import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeftRight, ChevronLeft, ChevronRight, Menu, DoorOpen, X, Flag } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import FloorMap from "@/components/FloorMap";
import RoutePanel from "@/components/RoutePanel";
import SearchBar from "@/components/SearchBar";
import { BLOCKS, floorsOfBlock, buildGlobalGraph, getSearchableRooms, findBlock, floorBlockOf } from "@/data/floorsData";
import { findPath, splitByFloor, generateInstructions, computeDistance, estimateWalkTime } from "@/utils/pathfinding";
import { speak, setMuted as setSpeechMuted, getMuted, stopSpeaking } from "@/utils/voice";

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
  const [route, setRoute] = useState(null); // { pathIds, parts: [{block, pathIds}] , crossBlock }
  const [catChooser, setCatChooser] = useState(null); // { category, options: [] } when a flashcard maps to multiple rooms
  const [stepIndex, setStepIndex] = useState(0); // current step in guided playback
  const [playing, setPlaying] = useState(false); // guided navigation playback state
  const playTimerRef = useRef(null);

  const graph = useMemo(() => buildGlobalGraph(), []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cat = params.get("category");
    if (!cat) return;
    // Rooms belonging to the clicked flashcard category.
    const matches = getSearchableRooms().filter((r) => r.category === cat);
    if (matches.length === 0) {
      toast.info(`Showing ${cat}. Pick a starting point and destination.`);
    } else if (matches.length === 1) {
      // Single location — auto-fill the destination directly.
      setEnd(matches[0]);
      toast.info(`Destination set to ${matches[0].name}. Now pick your starting point.`);
    } else {
      // Multiple locations — let the user choose which one they mean.
      setCatChooser({ category: cat, options: matches });
    }
  }, [location.search]);

  const pickCategoryOption = (opt) => {
    setEnd(opt);
    setCatChooser(null);
    toast.info(`Destination set to ${opt.name}. Now pick your starting point.`);
  };

  // Optional: open the navigator focused on a specific block (from the home
  // "Explore blocks" buttons). Additive — when no ?block= is present, the
  // default block/floor stay exactly as before.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const blk = params.get("block");
    if (blk && findBlock(blk)) {
      setCurrentBlock(blk);
      const first = floorsOfBlock(blk)[0];
      if (first) setCurrentFloor(first.id);
    }
  }, [location.search]);

  const startNode = useMemo(() => (start ? { ...graph.nodes[start.id], id: start.id, name: start.name, floorLabel: start.floorLabel, floor: start.floor, block: start.block, blockLabel: start.blockLabel } : null), [start, graph]);
  const endNode   = useMemo(() => (end   ? { ...graph.nodes[end.id],   id: end.id,   name: end.name,   floorLabel: end.floorLabel,   floor: end.floor,   block: end.block,   blockLabel: end.blockLabel } : null), [end, graph]);

  const { instructions, distance, walkTime, floorsSpanned, segments } = useMemo(() => {
    if (!route) return { instructions: [], distance: 0, walkTime: 0, floorsSpanned: "1", segments: [] };
    const segs = splitByFloor(graph, route.pathIds);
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
    const wt = estimateWalkTime(d);
    const uniqueFloors = new Set(segs.map((s) => s.floor));
    return { instructions: instr, distance: d, walkTime: wt, floorsSpanned: `${uniqueFloors.size}`, segments: segs };
  }, [route, graph]);

  // Compute route when both endpoints are chosen
  useEffect(() => {
    if (!start || !end) { setRoute(null); return; }
    if (start.id === end.id) { toast.warning("Start and destination are the same."); setRoute(null); return; }
    setLoading(true);
    stopSpeaking();
    const t = setTimeout(() => {
      // Cross-block?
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
        // Focus on start floor and start block
        setCurrentBlock(start.block);
        setCurrentFloor(start.floor);
        setLoading(false);
        toast.success(`Cross-block route ready — ${sBlock.label} → ${dBlock.label}`);
        return;
      }
      const p = findPath(graph, start.id, end.id);
      if (!p) { toast.error("No route found."); setRoute(null); setLoading(false); return; }
      setRoute({ pathIds: p, parts: [{ block: start.block, pathIds: p }], crossBlock: false });
      setCurrentBlock(start.block);
      setCurrentFloor(start.floor);
      setLoading(false);
      toast.success(`Route ready — ${splitByFloor(graph, p).length} floor(s)`);
    }, 650);
    return () => clearTimeout(t);
  }, [start, end, graph]);

  // Guided step-by-step playback. Voice reads the SAME textual steps shown in the
  // Route panel, floor switching follows each step, and progression is slowed down
  // so the movement is easy to follow. The route/A* algorithm is untouched.
  const STEP_DWELL_MS = 3600; // slowed pace so each step is understandable

  // (Re)start playback whenever a fresh route / instruction set is produced.
  useEffect(() => {
    if (instructions.length > 0) {
      setStepIndex(0);
      setPlaying(true);
    } else {
      setPlaying(false);
      setStepIndex(0);
    }
  }, [instructions]);

  // Drive the current step: sync the floor, speak the step text, then advance.
  useEffect(() => {
    if (playTimerRef.current) { clearTimeout(playTimerRef.current); playTimerRef.current = null; }
    if (!playing || instructions.length === 0) return;
    const step = instructions[stepIndex];
    if (!step) return;
    if (step.floor) {
      setCurrentFloor(step.floor);
      setCurrentBlock(floorBlockOf(step.floor) || currentBlock);
    }
    speak(step.text);
    const isLast = stepIndex >= instructions.length - 1;
    playTimerRef.current = setTimeout(() => {
      if (isLast) setPlaying(false);
      else setStepIndex((i) => Math.min(i + 1, instructions.length - 1));
    }, STEP_DWELL_MS);
    return () => { if (playTimerRef.current) clearTimeout(playTimerRef.current); };
  }, [playing, stepIndex, instructions]);

  // Stop any speech when leaving the navigator.
  useEffect(() => () => stopSpeaking(), []);

  const allFloors = useMemo(() => BLOCKS.flatMap((b) => b.floors), []);
  const floor = allFloors.find((f) => f.id === currentFloor) || floorsOfBlock(currentBlock)[0];

  const swap = () => {
    if (!start && !end) return;
    setStart(end);
    setEnd(start);
  };

  const toggleMute = () => {
    const nv = !muted; setMutedState(nv); setSpeechMuted(nv);
    if (nv) toast("Voice guidance muted"); else toast("Voice guidance on");
  };

  const speakAll = () => {
    if (!instructions.length) return;
    const text = instructions.map((s) => s.text).join(" ");
    setSpeechMuted(false); setMutedState(false);
    speak(text);
  };

  const togglePlay = () => {
    if (!instructions.length) return;
    if (playing) {
      setPlaying(false);
      stopSpeaking();
      if (playTimerRef.current) clearTimeout(playTimerRef.current);
    } else {
      // If the walk already finished, start again from the first step.
      if (stepIndex >= instructions.length - 1) setStepIndex(0);
      setPlaying(true);
    }
  };

  const replayStep = () => {
    const step = instructions[stepIndex];
    if (!step) return;
    setSpeechMuted(false);
    setMutedState(false);
    stopSpeaking();
    speak(step.text);
  };

  const restartNav = () => {
    if (!instructions.length) return;
    stopSpeaking();
    if (playTimerRef.current) clearTimeout(playTimerRef.current);
    setStepIndex(0);
    setPlaying(true);
  };

  const selectBlock = (b) => {
    setCurrentBlock(b);
    // Default to that block's ground floor
    const first = floorsOfBlock(b)[0];
    if (first) setCurrentFloor(first.id);
  };

  return (
    <div className="h-screen w-full flex flex-col overflow-hidden bg-[#F8FAFC]">
      <div className="md:hidden flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-white">
        <button onClick={() => navigate("/")} className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center" data-testid="mobile-back-btn">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="font-display font-bold text-sm">NavAIgator · {floor.label}</div>
        <div className="w-9" />
      </div>

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          currentBlock={currentBlock}
          onSelectBlock={selectBlock}
          currentFloor={currentFloor}
          onSelectFloor={(fid) => {
            setCurrentFloor(fid);
            setCurrentBlock(floorBlockOf(fid) || "b2");
          }}
          collapsed={collapsed}
        />

        <main className="flex-1 flex flex-col min-w-0">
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

          <div className="flex-1 relative p-4 md:p-6 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div key={currentFloor} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="w-full h-full">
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

            {/* Cross-block banner */}
            {route?.crossBlock && (
              <div className="absolute bottom-24 left-1/2 -translate-x-1/2 max-w-md rounded-2xl bg-amber-50 border border-amber-200 shadow-lg px-4 py-3 flex items-start gap-3" data-testid="cross-block-banner">
                <div className="w-9 h-9 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0"><DoorOpen className="w-4 h-4" /></div>
                <div className="text-xs text-amber-900 leading-snug">
                  <b>Cross-block navigation.</b> Exit {findBlock(route.parts[0].block).label} through its Main Entrance, then head to {findBlock(route.parts[1].block).label} Main Entrance to continue.
                </div>
              </div>
            )}

            {/* Floor stepper */}
            {segments.length > 1 && (
              <div className="absolute bottom-20 lg:bottom-8 left-1/2 -translate-x-1/2 rounded-full bg-white/95 backdrop-blur border border-slate-200 shadow-lg px-2 py-2 flex items-center gap-1 max-w-[90vw] overflow-x-auto slim-scroll" data-testid="floor-stepper">
                {segments.map((s, i) => {
                  const f = allFloors.find((x) => x.id === s.floor);
                  if (!f) return null;
                  const active = currentFloor === s.floor;
                  const stepBlock = floorBlockOf(s.floor) || "b2";
                  const blockPrefix = `${stepBlock.toUpperCase()}·`;
                  return (
                    <button
                      key={i}
                      data-testid={`floor-stepper-${s.floor}`}
                      onClick={() => { setCurrentFloor(s.floor); setCurrentBlock(stepBlock); }}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1 transition-colors duration-200 ${active ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}
                    >
                      {blockPrefix}{f.short}
                      {i < segments.length - 1 && <ChevronRight className="w-3 h-3 opacity-70" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </main>

        <RoutePanel
          startNode={startNode ? { name: start.name, floorLabel: `${start.blockLabel} · ${start.floorLabel}` } : null}
          endNode={endNode ? { name: end.name, floorLabel: `${end.blockLabel} · ${end.floorLabel}` } : null}
          distance={distance}
          walkTime={walkTime}
          floorsSpanned={floorsSpanned}
          instructions={instructions}
          muted={muted}
          onToggleMute={toggleMute}
          onSpeakAll={speakAll}
          loading={loading}
          playing={playing}
          onTogglePlay={togglePlay}
          onReplay={replayStep}
          onRestart={restartNav}
          currentStep={stepIndex}
        />
      </div>

      {/* Category chooser — appears when a flashcard maps to multiple rooms */}
      <AnimatePresence>
        {catChooser && (
          <motion.div
            data-testid="category-chooser-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setCatChooser(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-white shadow-[0_30px_60px_rgb(15,23,42,0.25)] border border-slate-200 overflow-hidden"
            >
              <div className="p-5 border-b border-slate-100 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                  <Flag className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-semibold tracking-widest uppercase text-blue-600">Choose destination</div>
                  <div className="font-display text-lg font-bold text-slate-900 leading-tight">
                    Which {catChooser.category} do you mean?
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{catChooser.options.length} locations found · pick one</div>
                </div>
                <button
                  data-testid="category-chooser-close"
                  onClick={() => setCatChooser(null)}
                  className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="max-h-[60vh] overflow-auto slim-scroll p-2">
                {catChooser.options.map((opt) => (
                  <button
                    key={opt.id}
                    data-testid={`category-chooser-option-${opt.id}`}
                    onClick={() => pickCategoryOption(opt)}
                    className="w-full text-left px-3 py-3 rounded-xl flex items-center gap-3 hover:bg-blue-50 transition-colors duration-150"
                  >
                    <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-display font-bold text-xs shrink-0">
                      {opt.number}
                    </div>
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

    </div>
  );
}
