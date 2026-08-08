import { useMemo, useState, useEffect, useRef } from "react";
import { Search, MapPin, Flag, X } from "lucide-react";
import { getSearchableRooms } from "@/data/floorsData";

// Per-block search-result badge styling. Falls back to the Block 2 (blue) style
// for any block id not listed here, so new blocks never render unstyled.
const BLOCK_BADGE_STYLES = {
  b1: { short: "B1", cls: "text-amber-700 bg-amber-50" },
  b2: { short: "B2", cls: "text-blue-700 bg-blue-50" },
  b3: { short: "B3", cls: "text-emerald-700 bg-emerald-50" },
  b4: { short: "B4", cls: "text-purple-700 bg-purple-50" },
};
const blockBadge = (blockId) => BLOCK_BADGE_STYLES[blockId] || { short: blockId?.toUpperCase() || "?", cls: "text-blue-700 bg-blue-50" };

export default function SearchBar({ label, placeholder, value, onSelect, testId, icon = "pin" }) {
  const [q, setQ] = useState(value?.displayText || "");
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const inputRef = useRef(null);
  const items = useMemo(() => getSearchableRooms(), []);

  useEffect(() => { setQ(value?.displayText || ""); }, [value]);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items.slice(0, 8);
    return items.filter((r) => {
      const hay = `${r.number} ${r.name} ${r.category} ${r.keywords.join(" ")} ${r.floorLabel}`.toLowerCase();
      return hay.includes(s);
    }).slice(0, 10);
  }, [q, items]);

  const pick = (r) => {
    onSelect(r);
    setQ(r.displayText);
    setOpen(false);
  };

  const Icon = icon === "flag" ? Flag : MapPin;
  const iconColor = icon === "flag" ? "text-red-500" : "text-emerald-600";

  return (
    <div className="relative">
      <div className="text-[10px] font-semibold tracking-widest uppercase text-slate-500 mb-1.5">{label}</div>
      <div className="relative">
        <Icon className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${iconColor}`} />
        <input
          ref={inputRef}
          data-testid={testId}
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(0); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (!open) return;
            if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(h + 1, results.length - 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
            else if (e.key === "Enter") { e.preventDefault(); if (results[hi]) pick(results[hi]); }
            else if (e.key === "Escape") setOpen(false);
          }}
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-200 bg-white/95 pl-10 pr-9 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-[0_4px_16px_rgb(0,0,0,0.04)]"
        />
        {q && (
          <button
            data-testid={`${testId}-clear`}
            onClick={() => { setQ(""); onSelect(null); inputRef.current?.focus(); }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {open && results.length > 0 && (
        <div data-testid={`${testId}-dropdown`} className="absolute z-50 left-0 right-0 mt-2 rounded-xl bg-white border border-slate-200 shadow-[0_20px_40px_rgb(0,0,0,0.12)] max-h-72 overflow-auto slim-scroll">
          {results.map((r, i) => (
            <button
              key={r.id}
              data-testid={`${testId}-option-${r.id}`}
              onMouseDown={(e) => { e.preventDefault(); pick(r); }}
              className={`w-full text-left px-4 py-2.5 flex items-center gap-3 border-b border-slate-100 last:border-0 transition-colors duration-150 ${i === hi ? "bg-blue-50" : "hover:bg-slate-50"}`}
            >
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-display font-bold text-xs shrink-0">{r.number}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="text-sm font-semibold text-slate-900 truncate">{r.name}</div>
                  {r.blockLabel && (
                    <span className={`text-[10px] font-bold rounded-full px-1.5 py-0.5 shrink-0 ${blockBadge(r.block).cls}`}>
                      {blockBadge(r.block).short}
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500 truncate">{r.category} · {r.blockLabel ? `${r.blockLabel} · ` : ""}{r.floorLabel}</div>
              </div>
              <Search className="w-3.5 h-3.5 text-slate-400" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
