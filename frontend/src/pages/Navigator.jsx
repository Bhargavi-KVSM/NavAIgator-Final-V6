import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeftRight, ChevronLeft, ChevronRight, Menu, X, Flag, Navigation,
  Play, Pause, RotateCcw, SkipBack, Volume2, VolumeX,
  ArrowUp, ArrowDown, ArrowLeft, ArrowRight, ChevronsRight, DoorOpen, ArrowUpRight,
  Star, MessageSquare, Gauge,
} from "lucide-react";
import Sidebar from "@/components/Sidebar";
import FloorMap from "@/components/FloorMap";
import SearchBar from "@/components/SearchBar";
import { BLOCKS, floorsOfBlock, buildGlobalGraph, getSearchableRooms, findBlock, floorBlockOf } from "@/data/floorsData";
import { findPath, splitByFloor, generateInstructions, computeDistance, estimateWalkTime } from "@/utils/pathfinding";
import { speak, setMuted as setSpeechMuted, getMuted, stopSpeaking } from "@/utils/voice";

const STEP_ICONS = {
  play: Navigation, flag: Flag, up: ArrowUp, down: ArrowDown,
  left: ArrowLeft, right: ArrowRight, arrow: ChevronsRight, cross: DoorOpen, stairs: ArrowUpRight,
};

const SPEED_DWELL = { fast: 2200, normal: 3600, slow: 5200 }; // guidance advance pace

export default function Navigator() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentBlock, setCurrentBlock] = useState("b2");
  const [currentFloor, setCurrentFloor] = useState("ground");
  const [collapsed, setCollapsed] = useState(false);
  const [start, setStart] = useState(null);
  const [end, setEnd] = useState(null);
  const [muted, setMutedState] = useState(getMuted());
  const [loading, setLoading] = useState(false);
  const [route, setRoute] = useState(null);
  const [catChooser, setCatChooser] = useState(null);

  // Active-navigation state machine: planning → active → arrived
  const [navMode, setNavMode] = useState("planning");
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [feedback, setFeedback] = useState({ open: false, rating: 0, message: "" });
  const playTimerRef = useRef(null);
  const spokenRef = useRef(-1);
  const [speed, setSpeed] = useState("normal");

  const graph = useMemo(() => buildGlobalGraph(), []);

  // Category destination coming from the Home screen.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cat = params.get("category");
    if (!cat) return;
    const matches = getSearchableRooms().filter((r) => r.category === cat);
    if (matches.length === 0) {
      toast.info(`Showing ${cat}. Pick a starting point and destination.`);
    } else if (matches.length === 1) {
      setEnd(matches[0]);
      toast.info("Destination selected. Please select your starting point to continue.");
    } else {
      setCatChooser({ category: cat, options: matches });
    }
  }, [location.search]);

  const pickCategoryOption = (opt) => {
    setEnd(opt);
    setCatChooser(null);
    toast.info("Destination selected. Please select your starting point to continue.");
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const blk = params.get("block");
    if (blk && findBlock(blk)) {
      setCurrentBlock(blk);
      const first = floorsOfBlock(blk)[0];
      if (first) setCurrentFloor(first.id);
    }
  }, [location.search]);

  // Live hero demo deep-link: /navigate?from=<id>&to=<id> preselects a sample route.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const from = params.get("from");
    const to = params.get("to");
    if (!from && !to) return;
    const rooms = getSearchableRooms();
    if (from) { const f = rooms.find((r) => r.id === from); if (f) setStart(f); }
    if (to) { const t = rooms.find((r) => r.id === to); if (t) setEnd(t); }
  }, [location.search]);

  const startNode = useMemo(() => (start ? { ...graph.nodes[start.id], id: start.id, name: start.name, floorLabel: start.floorLabel, floor: start.floor, block: start.block, blockLabel: start.blockLabel } : null), [start, graph]);
  const endNode   = useMemo(() => (end   ? { ...graph.nodes[end.id],   id: end.id,   name: end.name,   floorLabel: end.floorLabel,   floor: end.floor,   block: end.block,   blockLabel: end.blockLabel } : null), [end, graph]);

  const { instructions, distance, walkTime } = useMemo(() => {
    if (!route) return { instructions: [], distance: 0, walkTime: 0 };
    let instr = [];
    let d = 0;
    if (route.crossBlock) {
      const b1Ins = generateInstructions(graph, route.parts[0].pathIds);
      const b2Ins = generateInstructions(graph, route.parts[1].pathIds);
      const srcBlockLabel = findBlock(route.parts[0].block).label;
      const dstBlockLabel = findBlock(route.parts[1].block).label;
      const crossStep = { icon: "cross", text: `You have reached the exit of ${srcBlockLabel}. Proceed to ${dstBlockLabel} Main Entrance to continue.` };
      instr = [...b1Ins, crossStep, ...b2Ins];
      d = computeDistance(graph, route.parts[0].pathIds) + computeDistance(graph, route.parts[1].pathIds);
    } else {
      instr = generateInstructions(graph, route.pathIds);
      d = computeDistance(graph, route.pathIds);
    }
    return { instructions: instr, distance: d, walkTime: estimateWalkTime(d) };
  }, [route, graph]);

  // Compute the route when both endpoints are chosen (preview only — navigation
  // does NOT begin until the user presses START NAVIGATION).
  useEffect(() => {
    if (!start || !end) { setRoute(null); return; }
    if (start.id === end.id) { toast.warning("Start and destination are the same."); setRoute(null); return; }
    setLoading(true);
    stopSpeaking();
    const t = setTimeout(() => {
      if (start.block !== end.block) {
        const sBlock = findBlock(start.block);
        const dBlock = findBlock(end.block);
        const p1 = findPath(graph, start.id, sBlock.entryNodeId);
        const p2 = findPath(graph, dBlock.entryNodeId, end.id);
        if (!p1 || !p2) { toast.error("No route found."); setRoute(null); setLoading(false); return; }
        setRoute({
          pathIds: [...p1, ...p2],
          parts: [{ block: start.block, pathIds: p1 }, { block: end.block, pathIds: p2 }],
          crossBlock: true,
        });
        setCurrentBlock(start.block);
        setCurrentFloor(start.floor);
        setLoading(false);
        toast.success(`Route ready · ${sBlock.label} to ${dBlock.label}`);
        return;
      }
      const p = findPath(graph, start.id, end.id);
      if (!p) { toast.error("No route found."); setRoute(null); setLoading(false); return; }
      setRoute({ pathIds: p, parts: [{ block: start.block, pathIds: p }], crossBlock: false });
      setCurrentBlock(start.block);
      setCurrentFloor(start.floor);
      setLoading(false);
      toast.success(`Route ready · ${splitByFloor(graph, p).length} floor(s)`);
    }, 650);
    return () => clearTimeout(t);
  }, [start, end, graph]);

  // A fresh route resets progression but never auto-starts playback.
  useEffect(() => {
    setStepIndex(0);
    setPlaying(false);
    spokenRef.current = -1;
  }, [instructions]);

  // Progressive guidance driver — only runs in active navigation mode.
  useEffect(() => {
    if (playTimerRef.current) { clearTimeout(playTimerRef.current); playTimerRef.current = null; }
    if (navMode !== "active" || !playing || instructions.length === 0) return;
    const step = instructions[stepIndex];
    if (!step) return;
    if (step.floor) {
      setCurrentFloor(step.floor);
      setCurrentBlock(floorBlockOf(step.floor) || currentBlock);
    }
    // Speak once per step (changing speed reschedules the timer without repeating audio).
    if (spokenRef.current !== stepIndex) {
      speak(step.text);
      spokenRef.current = stepIndex;
    }
    const isLast = stepIndex >= instructions.length - 1;
    playTimerRef.current = setTimeout(() => {
      if (isLast) { setPlaying(false); setNavMode("arrived"); }
      else setStepIndex((i) => Math.min(i + 1, instructions.length - 1));
    }, SPEED_DWELL[speed]);
    return () => { if (playTimerRef.current) clearTimeout(playTimerRef.current); };
  }, [navMode, playing, stepIndex, instructions, speed]);

  useEffect(() => () => stopSpeaking(), []);

  const allFloors = useMemo(() => BLOCKS.flatMap((b) => b.floors), []);
  const floor = allFloors.find((f) => f.id === currentFloor) || floorsOfBlock(currentBlock)[0];
  const currentBlockLabel = findBlock(currentBlock)?.label || "";
  const currentInstruction = instructions[stepIndex];
  const InstrIcon = STEP_ICONS[currentInstruction?.icon] || Navigation;
  const timeStr = walkTime < 1 ? `${Math.round(walkTime * 60)} sec` : `${walkTime.toFixed(1)} min`;

  const swap = () => {
    if (!start && !end) return;
    setStart(end);
    setEnd(start);
  };

  const toggleMute = () => {
    const nv = !muted; setMutedState(nv); setSpeechMuted(nv);
    if (nv) toast("Voice guidance muted"); else toast("Voice guidance on");
  };

  const selectBlock = (b) => {
    setCurrentBlock(b);
    const first = floorsOfBlock(b)[0];
    if (first) setCurrentFloor(first.id);
  };

  const startNavigation = () => {
    if (!start && !end) { toast.warning("Please select your starting point and destination."); return; }
    if (!start) { toast.warning("Please select your starting point."); return; }
    if (!end) { toast.warning("Please select your destination."); return; }
    if (loading || !route) { toast.info("Preparing your route… please tap Start again in a moment."); return; }
    // Dismiss the mobile keyboard so it never covers the floor plan.
    if (typeof document !== "undefined" && document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
    setStepIndex(0);
    spokenRef.current = -1;
    setNavMode("active");
    setPlaying(true);
  };

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      stopSpeaking();
      if (playTimerRef.current) clearTimeout(playTimerRef.current);
    } else {
      setPlaying(true);
    }
  };

  const repeatStep = () => {
    const step = instructions[stepIndex];
    if (!step) return;
    setSpeechMuted(false); setMutedState(false);
    stopSpeaking();
    speak(step.text);
  };

  const doRestart = () => {
    setConfirmRestart(false);
    stopSpeaking();
    if (playTimerRef.current) clearTimeout(playTimerRef.current);
    setStepIndex(0);
    spokenRef.current = -1;
    setNavMode("active");
    setPlaying(true);
  };

  const exitActive = () => {
    setPlaying(false);
    stopSpeaking();
    if (playTimerRef.current) clearTimeout(playTimerRef.current);
    setNavMode("planning");
    setStepIndex(0);
    spokenRef.current = -1;
  };

  const navigateAgain = () => {
    setPlaying(false);
    stopSpeaking();
    setNavMode("planning");
    setStepIndex(0);
    spokenRef.current = -1;
    setStart(null);
    setEnd(null);
    setRoute(null);
  };

  const submitFeedback = async () => {
    try {
      await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: feedback.rating || null,
          message: feedback.message || "",
          route: start && end ? `${start.name} → ${end.name}` : null,
        }),
      });
    } catch (e) { /* non-blocking */ }
    toast.success("Thanks for your feedback!");
    setFeedback({ open: false, rating: 0, message: "" });
    navigateAgain();
  };

  const planningHint = !start && !end ? "Select your destination, then your starting point"
    : !start ? "Select your starting point"
    : !end ? "Select your destination"
    : loading ? "Preparing route…" : null;

  const ctrlBtn = "w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors duration-200 shrink-0";

  return (
    <div className="h-screen w-full flex flex-col overflow-hidden bg-[#F8FAFC]">
      {/* Mobile top bar — planning only */}
      {navMode === "planning" && (
        <div className="md:hidden flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-white">
          <button onClick={() => navigate("/")} className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center" data-testid="mobile-back-btn">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="font-display font-bold text-sm">NavAIgator · {floor.label}</div>
          <div className="w-9" />
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        {navMode === "planning" && (
          <Sidebar
            currentBlock={currentBlock}
            onSelectBlock={selectBlock}
            currentFloor={currentFloor}
            onSelectFloor={(fid) => { setCurrentFloor(fid); setCurrentBlock(floorBlockOf(fid) || "b2"); }}
            collapsed={collapsed}
          />
        )}

        <main className="flex-1 flex flex-col min-w-0">
          {/* ================= TOP ZONE ================= */}
          {navMode === "planning" ? (
            <div className="relative z-20 p-4 md:p-6 border-b border-slate-200 bg-white/80 backdrop-blur">
              <div className="flex items-center gap-3">
                <button data-testid="sidebar-toggle-btn" onClick={() => setCollapsed((v) => !v)} className="hidden md:flex w-10 h-10 rounded-xl border border-slate-200 bg-white items-center justify-center hover:bg-slate-50 transition-colors duration-200">
                  <Menu className="w-4 h-4 text-slate-600" />
                </button>
                <div className="flex-1 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 md:gap-4 items-end">
                  <SearchBar label="Starting point" placeholder="Search room, lab, library…" value={start} onSelect={setStart} testId="search-start" icon="pin" />
                  <button data-testid="swap-btn" onClick={swap} className="hidden md:flex w-10 h-10 rounded-full border border-slate-200 bg-white items-center justify-center hover:bg-slate-50 transition-colors duration-200 mb-1" title="Swap start & destination">
                    <ArrowLeftRight className="w-4 h-4 text-slate-600" />
                  </button>
                  <SearchBar label="Destination" placeholder="Where to?" value={end} onSelect={setEnd} testId="search-end" icon="flag" />
                </div>
              </div>

              {/* Mobile block + floor tabs */}
              <div className="md:hidden mt-3 space-y-2">
                <div className="flex gap-2">
                  {BLOCKS.map((b) => (
                    <button
                      key={b.id}
                      data-testid={`mobile-block-${b.id}`}
                      onClick={() => selectBlock(b.id)}
                      className={`flex-1 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors duration-200 ${currentBlock === b.id ? "bg-blue-600 text-white" : "bg-white text-slate-700 border border-slate-200"}`}
                    >{b.label}</button>
                  ))}
                </div>
                <div className="flex gap-2 overflow-x-auto slim-scroll pb-1">
                  {floorsOfBlock(currentBlock).map((f) => (
                    <button
                      key={f.id}
                      data-testid={`mobile-floor-${f.id}`}
                      onClick={() => setCurrentFloor(f.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors duration-200 ${currentFloor === f.id ? "bg-blue-600 text-white" : "bg-white text-slate-700 border border-slate-200"}`}
                    >{f.label}</button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="relative z-20 px-4 py-3 md:px-6 md:py-4 border-b border-slate-200 bg-white/90 backdrop-blur" data-testid="nav-guidance-bar">
              <div className="flex items-center gap-3">
                <button data-testid="nav-exit-btn" onClick={exitActive} className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center shrink-0 transition-colors duration-200">
                  <ChevronLeft className="w-4 h-4 text-slate-700" />
                </button>
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <InstrIcon className="w-5 h-5" strokeWidth={2.4} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] uppercase tracking-widest font-semibold text-blue-600">
                    {instructions.length ? `Step ${stepIndex + 1} of ${instructions.length}` : "Guidance"}
                  </div>
                  <div data-testid="nav-instruction-text" className="font-display text-base md:text-lg font-bold text-slate-900 leading-snug line-clamp-2">
                    {currentInstruction?.text || "Calculating route…"}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button data-testid="nav-repeat-btn" onClick={repeatStep} className={ctrlBtn} title="Repeat current instruction">
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button data-testid="nav-pause-btn" onClick={togglePlay} className={ctrlBtn} title={playing ? "Pause" : "Resume"}>
                    {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button data-testid="nav-restart-btn" onClick={() => setConfirmRestart(true)} className={ctrlBtn} title="Restart navigation">
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button data-testid="voice-toggle-btn" onClick={toggleMute} className={ctrlBtn} title={muted ? "Unmute voice" : "Mute voice"}>
                    {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              {/* Guidance speed control */}
              <div className="mt-2 flex items-center justify-end gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 flex items-center gap-1"><Gauge className="w-3.5 h-3.5" /> Speed</span>
                <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-0.5" data-testid="guidance-speed">
                  {[["fast", "Fast"], ["normal", "Normal"], ["slow", "Slow"]].map(([k, lbl]) => (
                    <button
                      key={k}
                      data-testid={`speed-${k}`}
                      onClick={() => setSpeed(k)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors duration-150 ${speed === k ? "bg-blue-600 text-white" : "text-slate-600 hover:text-slate-900"}`}
                    >{lbl}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= MIDDLE ZONE (map) ================= */}
          <div className="flex-1 relative p-4 md:p-6 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div key={currentFloor} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }} className="w-full h-full">
                <FloorMap
                  floor={floor}
                  graph={graph}
                  pathIds={route?.pathIds}
                  startNode={startNode}
                  endNode={endNode}
                  floorId={currentFloor}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ================= BOTTOM ZONE — planning CTA ================= */}
          {navMode === "planning" && (
            <div className="relative z-20 border-t border-slate-200 bg-white px-4 py-3 md:px-6 md:py-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2" data-testid="planning-cta-bar">
              {planningHint && (
                <div className="text-xs font-medium text-slate-500 text-center sm:text-left flex-1">{planningHint}</div>
              )}
              <button
                data-testid="start-navigation-btn"
                onClick={startNavigation}
                className="w-full sm:w-auto sm:min-w-[260px] inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 text-sm font-bold shadow-lg shadow-blue-500/25 transition-colors duration-200"
              >
                <Navigation className="w-4 h-4" /> START NAVIGATION
              </button>
            </div>
          )}

          {/* ================= BOTTOM ZONE (summary) ================= */}
          {navMode !== "planning" && end && (
            <div className="relative z-20 border-t border-slate-200 bg-white px-4 py-3 md:px-6 md:py-4 flex items-center gap-3" data-testid="bottom-summary">
              <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0"><Flag className="w-5 h-5" /></div>
              <div className="flex-1 min-w-0">
                <div className="font-display text-base md:text-lg font-bold text-slate-900 truncate" data-testid="summary-destination">{end.name}</div>
                <div className="text-sm text-slate-700" data-testid="summary-distance">{distance.toFixed(0)} m • {timeStr}</div>
              </div>
              <div className="text-right shrink-0" data-testid="summary-location">
                <div className="text-xs font-semibold text-slate-900">{currentBlockLabel}</div>
                <div className="text-xs text-slate-500">{floor.label}</div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Category chooser */}
      <AnimatePresence>
        {catChooser && (
          <motion.div
            data-testid="category-chooser-overlay"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setCatChooser(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.25 }} onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-white shadow-[0_30px_60px_rgb(15,23,42,0.25)] border border-slate-200 overflow-hidden"
            >
              <div className="p-5 border-b border-slate-100 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0"><Flag className="w-5 h-5 text-blue-600" /></div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-semibold tracking-widest uppercase text-blue-600">Choose destination</div>
                  <div className="font-display text-lg font-bold text-slate-900 leading-tight">Which {catChooser.category} do you mean?</div>
                  <div className="text-xs text-slate-500 mt-0.5">{catChooser.options.length} locations found · pick one</div>
                </div>
                <button data-testid="category-chooser-close" onClick={() => setCatChooser(null)} className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 shrink-0"><X className="w-4 h-4" /></button>
              </div>
              <div className="max-h-[60vh] overflow-auto slim-scroll p-2">
                {catChooser.options.map((opt) => (
                  <button
                    key={opt.id}
                    data-testid={`category-chooser-option-${opt.id}`}
                    onClick={() => pickCategoryOption(opt)}
                    className="w-full text-left px-3 py-3 rounded-xl flex items-center gap-3 hover:bg-blue-50 transition-colors duration-150"
                  >
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-display font-bold text-xs shrink-0">{opt.number}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">{opt.name}</div>
                      <div className="text-xs text-slate-500 truncate">{opt.blockLabel} · {opt.floorLabel}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Restart confirmation */}
      <AnimatePresence>
        {confirmRestart && (
          <motion.div
            data-testid="restart-confirm-dialog"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setConfirmRestart(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.2 }} onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs rounded-3xl bg-white shadow-2xl border border-slate-200 p-6 text-center"
            >
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-3"><SkipBack className="w-5 h-5 text-blue-600" /></div>
              <div className="font-display text-lg font-bold text-slate-900">Restart navigation?</div>
              <div className="text-xs text-slate-500 mt-1">The route stays the same. Guidance starts again from the first step.</div>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <button data-testid="restart-confirm-cancel" onClick={() => setConfirmRestart(false)} className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 py-2.5 text-sm font-semibold transition-colors duration-200">Cancel</button>
                <button data-testid="restart-confirm-yes" onClick={doRestart} className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white py-2.5 text-sm font-semibold transition-colors duration-200">Restart</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Arrival screen */}
      <AnimatePresence>
        {navMode === "arrived" && (
          <motion.div
            data-testid="arrival-screen"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.96 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-sm rounded-3xl bg-white shadow-2xl border border-slate-200 p-7 text-center"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4"><Flag className="w-7 h-7 text-emerald-600" /></div>
              <div className="font-display text-xl font-black text-slate-900 leading-tight">You've arrived at {end?.name}.</div>
              <div className="text-sm text-slate-500 mt-1">{currentBlockLabel} · {floor.label}</div>
              <div className="mt-6 space-y-2">
                <button data-testid="arrival-navigate-again" onClick={navigateAgain} className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-sm font-bold transition-colors duration-200">
                  <Navigation className="w-4 h-4" /> Navigate Again
                </button>
                <button data-testid="arrival-feedback" onClick={() => setFeedback({ open: true, rating: 0, message: "" })} className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 py-3 text-sm font-semibold transition-colors duration-200">
                  <MessageSquare className="w-4 h-4" /> Give Feedback
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Feedback modal */}
      <AnimatePresence>
        {feedback.open && (
          <motion.div
            data-testid="feedback-modal"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm"
            onClick={() => setFeedback((f) => ({ ...f, open: false }))}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.25 }} onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-white shadow-2xl border border-slate-200 p-6"
            >
              <div className="flex items-center justify-between">
                <div className="font-display text-lg font-bold text-slate-900">How was your navigation?</div>
                <button data-testid="feedback-close" onClick={() => setFeedback((f) => ({ ...f, open: false }))} className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400"><X className="w-4 h-4" /></button>
              </div>
              <div className="flex items-center gap-1.5 mt-4">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} data-testid={`feedback-star-${n}`} onClick={() => setFeedback((f) => ({ ...f, rating: n }))} className="p-1">
                    <Star className={`w-6 h-6 ${n <= feedback.rating ? "text-amber-400 fill-amber-400" : "text-slate-300"}`} />
                  </button>
                ))}
              </div>
              <textarea
                data-testid="feedback-text"
                value={feedback.message}
                onChange={(e) => setFeedback((f) => ({ ...f, message: e.target.value }))}
                placeholder="Tell us what worked well or what we can improve…"
                rows={4}
                className="mt-4 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button data-testid="feedback-submit" onClick={submitFeedback} className="mt-4 w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white py-3 text-sm font-semibold transition-colors duration-200">Submit feedback</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
