import { Building2, Home, ChevronRight, Navigation, LayoutGrid } from "lucide-react";
import { BLOCKS, floorsOfBlock } from "@/data/floorsData";
import { useNavigate } from "react-router-dom";

export default function Sidebar({ currentBlock, onSelectBlock, currentFloor, onSelectFloor, collapsed }) {
  const nav = useNavigate();
  const block = BLOCKS.find((b) => b.id === currentBlock) || BLOCKS[0];
  const floors = floorsOfBlock(currentBlock);

  return (
    <aside className={`hidden md:flex flex-col ${collapsed ? "w-[76px]" : "w-[300px]"} shrink-0 bg-white border-r border-slate-200 h-full transition-[width] duration-300`} data-testid="sidebar">
      <div className="p-5 border-b border-slate-100 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-500 flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
          <Navigation className="w-5 h-5 text-white" strokeWidth={2.5} />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <div className="font-display font-bold text-slate-900 leading-none">NavAIgator</div>
            <div className="text-[11px] text-slate-500 mt-1 leading-none">MRECW · Multi-block</div>
          </div>
        )}
      </div>

      <button
        data-testid="sidebar-home-btn"
        onClick={() => nav("/")}
        className="mx-3 mt-3 flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors duration-200"
      >
        <Home className="w-4 h-4" /> {!collapsed && <span>Home</span>}
      </button>

      {/* Block switcher */}
      <div className="mx-3 mt-4 flex items-center gap-2 px-3">
        <LayoutGrid className="w-4 h-4 text-blue-600" />
        {!collapsed && <div className="text-xs font-semibold tracking-widest uppercase text-slate-500">Select Block</div>}
      </div>
      <div className="mx-3 mt-2 grid grid-cols-2 gap-2">
        {BLOCKS.map((b) => {
          const active = currentBlock === b.id;
          return (
            <button
              key={b.id}
              data-testid={`sidebar-block-${b.id}`}
              onClick={() => onSelectBlock(b.id)}
              className={`px-2 py-2 rounded-xl text-xs font-semibold transition-colors duration-200 ${
                active ? "bg-blue-600 text-white shadow-md shadow-blue-500/20" : "bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {collapsed ? b.label.replace("Block ", "B") : b.label}
            </button>
          );
        })}
      </div>

      {/* Floors of current block */}
      <div className="mx-3 mt-4 flex items-center gap-2 px-3">
        <Building2 className="w-4 h-4 text-blue-600" />
        {!collapsed && <div className="text-xs font-semibold tracking-widest uppercase text-slate-500">{block.label} · Floors</div>}
      </div>

      <nav className="mt-2 px-3 space-y-1 flex-1 slim-scroll overflow-y-auto">
        {floors.map((f) => {
          const active = currentFloor === f.id;
          return (
            <button
              key={f.id}
              data-testid={`sidebar-floor-${f.id}`}
              onClick={() => onSelectFloor(f.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm transition-colors duration-200 ${
                active ? "bg-blue-50 text-blue-700 font-semibold" : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span className={`w-9 h-9 rounded-lg flex items-center justify-center font-display font-bold text-sm shrink-0 ${
                active ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"
              }`}>{f.short}</span>
              {!collapsed && (
                <>
                  <span className="flex-1 text-left">{f.label}</span>
                  {active && <ChevronRight className="w-4 h-4" />}
                </>
              )}
            </button>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="m-3 p-4 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
          <div className="text-[10px] uppercase tracking-widest font-semibold opacity-80">Powered by</div>
          <div className="font-display font-bold mt-1">A* Pathfinding</div>
          <div className="text-xs opacity-90 mt-1 leading-relaxed">Fully offline. Multi-block indoor routing.</div>
        </div>
      )}
    </aside>
  );
}
