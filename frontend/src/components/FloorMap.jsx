import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ZoomIn, ZoomOut, Locate, ArrowUp, ArrowDown } from "lucide-react";
import { FLOOR_ORDER } from "@/data/floorsData";

export default function FloorMap({ floor, graph, pathIds, startNode, endNode, floorId }) {
  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ dragging: false, startX: 0, startY: 0, pan: { x: 0, y: 0 } });

  const VIEWBOX_W = floor.vw || 1500;
  const VIEWBOX_H = floor.vh || 1000;

  // Nodes on THIS floor only (in original path order)
  const floorPathAll = useMemo(() => {
    if (!pathIds || !graph) return [];
    return pathIds
      .filter((id) => {
        const [prefix] = id.split("__");
        if (FLOOR_ORDER.includes(prefix)) return prefix === floorId;
        return graph.nodes[id]?.floor === floorId;
      })
      .map((id) => ({ id, ...graph.nodes[id] }));
  }, [pathIds, floorId, graph]);

  // The polyline that draws the walking route follows ONLY corridor/door/lift/stair
  // (not the room interior itself). Rooms are start/end markers only.
  const corridorPath = useMemo(() => floorPathAll.filter((n) => n.type !== "room"), [floorPathAll]);

  const pathD = useMemo(() => {
    if (corridorPath.length < 2) return "";
    return corridorPath.map((n, i) => `${i === 0 ? "M" : "L"} ${n.x} ${n.y}`).join(" ");
  }, [corridorPath]);

  const pathLen = useMemo(() => {
    let d = 0;
    for (let i = 1; i < corridorPath.length; i++) d += Math.hypot(corridorPath[i].x - corridorPath[i - 1].x, corridorPath[i].y - corridorPath[i - 1].y);
    return Math.max(d, 100);
  }, [corridorPath]);

  // Dashed "entry" segments from room markers on this floor to their door on the corridor
  const entrySegments = useMemo(() => {
    if (!floorPathAll.length) return [];
    const segs = [];
    for (let i = 0; i < floorPathAll.length; i++) {
      const n = floorPathAll[i];
      if (n.type !== "room") continue;
      const neighbour = i === 0 ? floorPathAll[i + 1] : floorPathAll[i - 1];
      if (neighbour) segs.push({ from: n, to: neighbour });
    }
    return segs;
  }, [floorPathAll]);

  // Determine transit direction on this floor's lift/stair
  const transit = useMemo(() => {
    if (!pathIds || !graph) return null;
    const idx = pathIds.findIndex((id) => id.startsWith(`${floorId}__`) && (id.endsWith("__lift") || id.endsWith("__leftStair") || id.endsWith("__rightStair") || id.endsWith("__centralStair")));
    if (idx === -1) return null;
    const id = pathIds[idx];
    const node = graph.nodes[id];
    const prevId = pathIds[idx - 1];
    const nextId = pathIds[idx + 1];
    const prevFloor = prevId ? prevId.split("__")[0] : null;
    const nextFloor = nextId ? nextId.split("__")[0] : null;
    const curIdx = FLOOR_ORDER.indexOf(floorId);
    const departTo = nextFloor && nextFloor !== floorId && FLOOR_ORDER.includes(nextFloor)
      ? (FLOOR_ORDER.indexOf(nextFloor) > curIdx ? "up" : "down") : null;
    const arriveFrom = prevFloor && prevFloor !== floorId && FLOOR_ORDER.includes(prevFloor)
      ? (FLOOR_ORDER.indexOf(prevFloor) < curIdx ? "below" : "above") : null;
    const kind = id.endsWith("__lift") ? "lift"
      : id.endsWith("__leftStair") ? "leftStair"
      : id.endsWith("__rightStair") ? "rightStair"
      : "centralStair";
    return { id, node, departTo, arriveFrom, kind };
  }, [pathIds, floorId, graph]);

  const startOnFloor = startNode && (startNode.id?.startsWith(`${floorId}__`) || graph?.nodes[startNode.id]?.floor === floorId) ? startNode : null;
  const endOnFloor = endNode && (endNode.id?.startsWith(`${floorId}__`) || graph?.nodes[endNode.id]?.floor === floorId) ? endNode : null;

  const onWheel = (e) => { e.preventDefault(); const d = e.deltaY > 0 ? -0.15 : 0.15; setScale((s) => Math.max(0.6, Math.min(3.5, s + d))); };
  const onMouseDown = (e) => { dragRef.current = { dragging: true, startX: e.clientX, startY: e.clientY, pan: { ...pan } }; };
  const onMouseMove = (e) => { if (!dragRef.current.dragging) return; setPan({ x: dragRef.current.pan.x + (e.clientX - dragRef.current.startX), y: dragRef.current.pan.y + (e.clientY - dragRef.current.startY) }); };
  const onMouseUp = () => { dragRef.current.dragging = false; };
  const reset = () => { setScale(1); setPan({ x: 0, y: 0 }); };
  useEffect(() => { reset(); }, [floorId]);

  const transitLabel = (kind) => (kind === "lift" ? "LIFT" : kind === "leftStair" ? "LEFT STAIRS" : kind === "rightStair" ? "RIGHT STAIRS" : "CENTRAL STAIRS");

  return (
    <div
      className="relative w-full h-full overflow-hidden bg-[#F1F5F9] rounded-2xl border border-slate-200 no-select"
      onWheel={onWheel} onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseUp}
      data-testid="floor-map-container"
    >
      <motion.div
        key={floorId}
        initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9 }}
        className="absolute inset-0 flex items-center justify-center"
        style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`, transformOrigin: "center", containerType: "size" }}
      >
        <div
          className="relative"
          style={{
            aspectRatio: `${VIEWBOX_W} / ${VIEWBOX_H}`,
            width: `min(100cqw, calc(100cqh * ${VIEWBOX_W} / ${VIEWBOX_H}))`,
            maxWidth: "100%",
            maxHeight: "100%",
          }}
        >
          <img src={floor.image} alt={floor.label} draggable={false} className="w-full h-full object-contain pointer-events-none select-none" />
          <svg viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`} className="absolute inset-0 w-full h-full" style={{ "--path-len": pathLen }}>
            {/* Static dashed entry lines from room markers to their corridor door */}
            {entrySegments.map((seg, i) => (
              <line
                key={`entry-${i}`}
                x1={seg.from.x} y1={seg.from.y} x2={seg.to.x} y2={seg.to.y}
                stroke="#60A5FA" strokeWidth="4" strokeLinecap="round"
                strokeDasharray="8 8" opacity="0.75"
              />
            ))}

            {/* Animated corridor route */}
            {pathD && (
              <>
                <path d={pathD} fill="none" stroke="#93C5FD" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" className="nav-route-glow" />
                <path d={pathD} fill="none" stroke="#3B82F6" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="nav-route" />
              </>
            )}

            {/* Transit marker with Go Up / Go Down */}
            {transit && (
              <g>
                <circle cx={transit.node.x} cy={transit.node.y} r="32" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="3" />
                <circle cx={transit.node.x} cy={transit.node.y} r="38" fill="none" stroke="#3B82F6" strokeWidth="2" opacity="0.35" className="pulse-ring" />
                {/* Icon inside — L for lift, ▲/▼ for stair direction */}
                {transit.kind === "lift" ? (
                  <text x={transit.node.x} y={transit.node.y + 7} textAnchor="middle" fontSize="20" fontWeight="900" fill="#1D4ED8">L</text>
                ) : (
                  <text x={transit.node.x} y={transit.node.y + 8} textAnchor="middle" fontSize="22" fontWeight="900" fill="#1D4ED8">
                    {transit.departTo === "down" ? "▼" : "▲"}
                  </text>
                )}
                {/* Label above */}
                <rect x={transit.node.x - 78} y={transit.node.y - 62} width="156" height="22" rx="11" fill="#1D4ED8" />
                <text x={transit.node.x} y={transit.node.y - 46} textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">{transitLabel(transit.kind)}</text>
                {/* Departure badge */}
                {transit.departTo && (
                  <>
                    <rect x={transit.node.x - 55} y={transit.node.y + 44} width="110" height="24" rx="12" fill={transit.departTo === "up" ? "#16A34A" : "#DC2626"} />
                    <text x={transit.node.x} y={transit.node.y + 60} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">
                      {transit.departTo === "up" ? "▲  GO UP" : "▼  GO DOWN"}
                    </text>
                  </>
                )}
                {/* Arrival badge if no departure (dest floor arrival via stair) */}
                {!transit.departTo && transit.arriveFrom && (
                  <>
                    <rect x={transit.node.x - 60} y={transit.node.y + 44} width="120" height="24" rx="12" fill="#0EA5E9" />
                    <text x={transit.node.x} y={transit.node.y + 60} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">
                      ARRIVE HERE
                    </text>
                  </>
                )}
              </g>
            )}

            {/* Start marker */}
            {startOnFloor && (
              <g>
                <circle cx={startOnFloor.x} cy={startOnFloor.y} r="20" fill="#16A34A" opacity="0.25" className="pulse-ring" />
                <circle cx={startOnFloor.x} cy={startOnFloor.y} r="13" fill="#16A34A" stroke="#fff" strokeWidth="3" />
                <rect x={startOnFloor.x - 30} y={startOnFloor.y - 42} width="60" height="20" rx="10" fill="#065F46" />
                <text x={startOnFloor.x} y={startOnFloor.y - 28} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">START</text>
              </g>
            )}
            {/* End marker */}
            {endOnFloor && (
              <g>
                <circle cx={endOnFloor.x} cy={endOnFloor.y} r="20" fill="#DC2626" opacity="0.2" className="pulse-ring" />
                <circle cx={endOnFloor.x} cy={endOnFloor.y} r="13" fill="#DC2626" stroke="#fff" strokeWidth="3" />
                <rect x={endOnFloor.x - 28} y={endOnFloor.y - 42} width="56" height="20" rx="10" fill="#7F1D1D" />
                <text x={endOnFloor.x} y={endOnFloor.y - 28} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">DEST</text>
              </g>
            )}
          </svg>
        </div>
      </motion.div>

      <div className="absolute right-4 bottom-4 flex flex-col gap-2 z-10">
        <button data-testid="map-zoom-in" onClick={() => setScale((s) => Math.min(3.5, s + 0.2))} className="w-11 h-11 rounded-full bg-white border border-slate-200 shadow-md hover:bg-slate-50 flex items-center justify-center transition-colors duration-200">
          <ZoomIn className="w-4 h-4 text-slate-700" />
        </button>
        <button data-testid="map-zoom-out" onClick={() => setScale((s) => Math.max(0.6, s - 0.2))} className="w-11 h-11 rounded-full bg-white border border-slate-200 shadow-md hover:bg-slate-50 flex items-center justify-center transition-colors duration-200">
          <ZoomOut className="w-4 h-4 text-slate-700" />
        </button>
        <button data-testid="map-reset" onClick={reset} className="w-11 h-11 rounded-full bg-white border border-slate-200 shadow-md hover:bg-slate-50 flex items-center justify-center transition-colors duration-200">
          <Locate className="w-4 h-4 text-blue-600" />
        </button>
      </div>

      <div className="absolute top-4 left-4 rounded-full bg-white/95 backdrop-blur border border-slate-200 shadow px-4 py-1.5 text-xs font-semibold text-slate-700 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-blue-600" /> {floor.label}
      </div>
    </div>
  );
}
