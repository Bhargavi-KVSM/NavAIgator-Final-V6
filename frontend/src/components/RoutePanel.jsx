import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Flag, ArrowUpRight, ArrowRight, ArrowLeft, ArrowUp, ArrowDown, Play, Pause, RotateCcw, SkipBack, Building2, Clock, Route, Layers, Volume2, VolumeX, ChevronsRight, DoorOpen, ChevronUp, ChevronDown } from "lucide-react";

const iconFor = (icon) => {
  switch (icon) {
    case "play": return Play;
    case "flag": return Flag;
    case "stairs": return ArrowUpRight;
    case "up": return ArrowUp;
    case "down": return ArrowDown;
    case "arrow": return ChevronsRight;
    case "cross": return DoorOpen;
    case "left": return ArrowLeft;
    case "right": return ArrowRight;
    default: return ChevronsRight;
  }
};

export default function RoutePanel({ startNode, endNode, distance, walkTime, instructions, floorsSpanned, muted, onToggleMute, onSpeakAll, loading, playing, onTogglePlay, onReplay, onRestart, currentStep }) {
  const hasRoute = startNode && endNode && instructions && instructions.length > 0;
  // Mobile bottom-sheet open/closed state (desktop is always the static side panel).
  const [sheetOpen, setSheetOpen] = useState(false);
  useEffect(() => { if (hasRoute) setSheetOpen(true); }, [hasRoute]);

  return (
    <aside
      data-testid="route-panel"
      className={`fixed inset-x-0 bottom-0 z-30 flex flex-col max-h-[68vh] rounded-t-3xl border-t border-slate-200 bg-white/95 backdrop-blur-xl shadow-[0_-12px_40px_rgba(15,23,42,0.15)] transition-transform duration-300
      lg:static lg:inset-auto lg:z-auto lg:max-h-none lg:h-full lg:w-[360px] lg:shrink-0 lg:rounded-none lg:border-t-0 lg:border-l lg:bg-white/85 lg:shadow-none lg:translate-y-0
      ${sheetOpen ? "translate-y-0" : "translate-y-[calc(100%-3.25rem)]"}`}
    >
      {/* Mobile-only drag handle / toggle */}
      <button
        type="button"
        data-testid="route-panel-handle"
        onClick={() => setSheetOpen((o) => !o)}
        className="lg:hidden relative w-full flex items-center justify-between px-5 pt-4 pb-2"
      >
        <span className="absolute left-1/2 -translate-x-1/2 top-1.5 w-10 h-1.5 rounded-full bg-slate-300" />
        <span className="text-sm font-semibold text-slate-900">{hasRoute ? "Your journey" : "Route details"}</span>
        {sheetOpen ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronUp className="w-4 h-4 text-slate-500" />}
      </button>

      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
        <div>
          <div className="text-[10px] font-semibold tracking-widest uppercase text-blue-600">Route Details</div>
          <div className="font-display text-lg font-bold text-slate-900 leading-tight mt-0.5">Your journey</div>
        </div>
        <button
          data-testid="voice-toggle-btn"
          onClick={onToggleMute}
          className={`w-10 h-10 rounded-full flex items-center justify-center border transition-colors duration-200 ${muted ? "bg-slate-100 border-slate-200 text-slate-500" : "bg-blue-50 border-blue-200 text-blue-700"}`}
          title={muted ? "Unmute voice guidance" : "Mute voice guidance"}
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      <div className="p-5 space-y-3 border-b border-slate-100">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0"><MapPin className="w-4 h-4" /></div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-semibold tracking-widest uppercase text-slate-400">From</div>
            <div className="text-sm font-semibold text-slate-900 truncate">{startNode?.name || startNode?.label || "Select a starting location"}</div>
            <div className="text-xs text-slate-500 truncate">{startNode?.floorLabel || "—"}</div>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0"><Flag className="w-4 h-4" /></div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-semibold tracking-widest uppercase text-slate-400">To</div>
            <div className="text-sm font-semibold text-slate-900 truncate">{endNode?.name || endNode?.label || "Select a destination"}</div>
            <div className="text-xs text-slate-500 truncate">{endNode?.floorLabel || "—"}</div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-6 flex-1 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin mb-4" />
          <div className="font-display font-bold text-slate-900">Calculating Optimal Route…</div>
          <div className="text-xs text-slate-500 mt-1">Running A* pathfinding across all floors</div>
        </div>
      ) : hasRoute ? (
        <>
          <div className="p-5 grid grid-cols-3 gap-2 border-b border-slate-100">
            <Stat icon={Route} label="Distance" value={`${distance.toFixed(0)} m`} />
            <Stat icon={Clock} label="Walk time" value={`${walkTime < 1 ? `${(walkTime * 60).toFixed(0)}s` : `${walkTime.toFixed(1)} min`}`} />
            <Stat icon={Layers} label="Floors" value={floorsSpanned || "1"} />
          </div>

          <div className="p-5 overflow-y-auto slim-scroll flex-1 min-h-0">
            <div className="text-[10px] font-semibold tracking-widest uppercase text-slate-500 mb-3">Step-by-step</div>
            <ol className="relative space-y-3">
              <span className="absolute left-[15px] top-2 bottom-2 w-px bg-slate-200" aria-hidden />
              {instructions.map((s, i) => {
                const Icon = iconFor(s.icon);
                const isCurrent = i === currentStep;
                return (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.05 * i }}
                    className={`relative flex items-start gap-3 rounded-lg transition-colors duration-300 ${isCurrent ? "bg-blue-50 -mx-2 px-2 py-1.5" : ""}`}
                    data-testid={`route-step-${i}`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 shrink-0 z-10 ${
                      isCurrent ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/30"
                      : i === 0 ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                      : i === instructions.length - 1 ? "bg-red-50 text-red-600 border-red-200"
                      : "bg-blue-50 text-blue-600 border-blue-200"
                    }`}>
                      <Icon className="w-3.5 h-3.5" strokeWidth={2.5} />
                    </div>
                    <div className={`pt-1 text-sm leading-snug ${isCurrent ? "text-slate-900 font-semibold" : "text-slate-800"}`}>{s.text}</div>
                  </motion.li>
                );
              })}
            </ol>

            {/* Pause / Replay / Restart guided-navigation controls */}
            <div className="mt-5 grid grid-cols-3 gap-2">
              <button
                data-testid="nav-pause-btn"
                onClick={onTogglePlay}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 py-3 text-sm font-semibold transition-colors duration-200"
                title={playing ? "Pause navigation & voice" : "Resume navigation & voice"}
              >
                {playing ? <><Pause className="w-4 h-4" /> Pause</> : <><Play className="w-4 h-4" /> Resume</>}
              </button>
              <button
                data-testid="nav-replay-btn"
                onClick={onReplay}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 py-3 text-sm font-semibold transition-colors duration-200"
                title="Replay current step"
              >
                <RotateCcw className="w-4 h-4" /> Replay
              </button>
              <button
                data-testid="nav-restart-btn"
                onClick={onRestart}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 py-3 text-sm font-semibold transition-colors duration-200"
                title="Restart navigation from the first step"
              >
                <SkipBack className="w-4 h-4" /> Restart
              </button>
            </div>

            <button
              data-testid="speak-directions-btn"
              onClick={onSpeakAll}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white py-3 text-sm font-semibold transition-colors duration-200"
            >
              <Volume2 className="w-4 h-4" /> Speak directions
            </button>
          </div>
        </>
      ) : (
        <div className="p-6 flex-1 flex flex-col items-center justify-center text-center">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mb-3"><Building2 className="w-6 h-6 text-blue-600" /></div>
          <div className="font-display font-bold text-slate-900">Plan your walk</div>
          <div className="text-xs text-slate-500 mt-1 leading-relaxed max-w-[240px]">Pick a starting point and destination to see the shortest route across all five floors.</div>
        </div>
      )}
    </aside>
  );
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 p-3">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-semibold text-slate-400"><Icon className="w-3 h-3" />{label}</div>
      <div className="font-display font-bold text-slate-900 mt-1 text-base">{value}</div>
    </div>
  );
}
