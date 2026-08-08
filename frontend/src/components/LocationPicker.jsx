import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Search, X, Building2, ChevronRight, MapPin, ChevronLeft } from "lucide-react";
import { getSearchableRooms, BLOCKS, CATEGORIES, FLOOR_ORDER } from "@/data/floorsData";

const BLOCK_BADGE_STYLES = {
  b1: { short: "B1", cls: "text-amber-700 bg-amber-50" },
  b2: { short: "B2", cls: "text-blue-700 bg-blue-50" },
  b3: { short: "B3", cls: "text-emerald-700 bg-emerald-50" },
  b4: { short: "B4", cls: "text-purple-700 bg-purple-50" },
};
const blockBadge = (id) => BLOCK_BADGE_STYLES[id] || { short: id?.toUpperCase() || "?", cls: "text-blue-700 bg-blue-50" };

const CAT_META = Object.fromEntries(CATEGORIES.map((c) => [c.key, c]));
const catLabel = (k) => CAT_META[k]?.label || k;
const catColor = (k) => CAT_META[k]?.color || "#64748B";
const catOrder = (k) => {
  const i = CATEGORIES.findIndex((c) => c.key === k);
  if (i !== -1) return i;
  return k === "Facility" ? 999 : 500;
};

// A single hierarchical Block → Category → Location selector shown inside ONE dialog.
export default function LocationPicker({ label, value, onSelect, onClose }) {
  const items = useMemo(() => getSearchableRooms(), []);
  const [q, setQ] = useState("");
  const [selBlock, setSelBlock] = useState(value?.block || BLOCKS[0].id);
  const [selCat, setSelCat] = useState(null);
  const [mobileStep, setMobileStep] = useState("block"); // block | cat | loc (mobile drill-down)

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Categories present in each block (derived from the REAL location data).
  const catsForBlock = useMemo(() => {
    const set = new Set();
    items.forEach((it) => { if (it.block === selBlock) set.add(it.category); });
    return Array.from(set).sort((a, b) => catOrder(a) - catOrder(b) || a.localeCompare(b));
  }, [items, selBlock]);

  const locsForCat = useMemo(() => {
    if (!selCat) return [];
    return items
      .filter((it) => it.block === selBlock && it.category === selCat)
      .sort((a, b) => (FLOOR_ORDER.indexOf(a.floor) - FLOOR_ORDER.indexOf(b.floor)) || a.name.localeCompare(b.name));
  }, [items, selBlock, selCat]);

  const searchResults = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return items.filter((r) => {
      const hay = `${r.number} ${r.name} ${r.category} ${r.keywords.join(" ")} ${r.blockLabel} ${r.floorLabel}`.toLowerCase();
      return hay.includes(s);
    }).slice(0, 60);
  }, [q, items]);

  const pick = (loc) => { onSelect(loc); };

  const selBlockLabel = BLOCKS.find((b) => b.id === selBlock)?.label || "Block";
  const countFor = (cat) => items.filter((it) => it.block === selBlock && it.category === cat).length;

  return createPortal((
    <div
      data-testid="location-picker-overlay"
      className="fixed inset-0 z-[70] flex items-end md:items-center justify-center bg-slate-900/40 backdrop-blur-sm p-0 md:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-3xl h-[88vh] md:h-[72vh] bg-white rounded-t-3xl md:rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        data-testid="location-picker-dialog"
      >
        {/* Header + search */}
        <div className="p-4 md:p-5 border-b border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-[10px] font-semibold tracking-widest uppercase text-blue-600">Select</div>
              <div className="font-display text-lg font-bold text-slate-900 leading-tight">{label}</div>
            </div>
            <button data-testid="location-picker-close" onClick={onClose} className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              autoFocus
              data-testid="location-picker-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && searchResults[0]) pick(searchResults[0]); }}
              placeholder="Search room, lab, library…"
              className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-9 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {q && (
              <button onClick={() => setQ("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        {q ? (
          <div className="flex-1 min-h-0 overflow-y-auto slim-scroll p-2" data-testid="location-picker-search-results">
            {searchResults.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">No matches for “{q}”.</div>
            ) : searchResults.map((r) => (
              <button
                key={r.id}
                data-testid={`location-option-${r.id}`}
                onClick={() => pick(r)}
                className="w-full text-left px-3 py-2.5 rounded-xl flex items-center gap-3 hover:bg-blue-50 transition-colors duration-150"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-display font-bold text-xs shrink-0">{r.number}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">{r.name}</div>
                    <span className={`text-[10px] font-bold rounded-full px-1.5 py-0.5 shrink-0 ${blockBadge(r.block).cls}`}>{blockBadge(r.block).short}</span>
                  </div>
                  <div className="text-xs text-slate-500 truncate">{catLabel(r.category)} · {r.blockLabel} · {r.floorLabel}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
              </button>
            ))}
          </div>
        ) : (
          <div className="flex-1 min-h-0 flex overflow-hidden">
            {/* LEVEL 1 — Blocks */}
            <div className={`${mobileStep === "block" ? "flex" : "hidden"} md:flex flex-col w-full md:w-52 md:border-r border-slate-100 overflow-y-auto slim-scroll`} data-testid="picker-blocks">
              <div className="hidden md:block px-4 pt-3 pb-1 text-[10px] font-semibold tracking-widest uppercase text-slate-400">Blocks</div>
              {BLOCKS.map((b) => {
                const active = selBlock === b.id;
                return (
                  <button
                    key={b.id}
                    data-testid={`picker-block-${b.id}`}
                    onMouseEnter={() => { setSelBlock(b.id); setSelCat(null); }}
                    onClick={() => { setSelBlock(b.id); setSelCat(null); setMobileStep("cat"); }}
                    className={`flex items-center gap-2.5 px-4 py-3 text-sm transition-colors duration-150 ${active ? "bg-blue-50 text-blue-700 font-semibold" : "text-slate-700 hover:bg-slate-50"}`}
                  >
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${active ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"}`}><Building2 className="w-4 h-4" /></span>
                    <span className="flex-1 text-left truncate">{b.label}</span>
                    <ChevronRight className="w-4 h-4 opacity-50" />
                  </button>
                );
              })}
            </div>

            {/* LEVEL 2 — Categories */}
            <div className={`${mobileStep === "cat" ? "flex" : "hidden"} md:flex flex-col w-full md:w-56 md:border-r border-slate-100 overflow-y-auto slim-scroll`} data-testid="picker-categories">
              <button className="md:hidden flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-blue-600 border-b border-slate-100" onClick={() => setMobileStep("block")}>
                <ChevronLeft className="w-4 h-4" /> {selBlockLabel}
              </button>
              <div className="hidden md:block px-4 pt-3 pb-1 text-[10px] font-semibold tracking-widest uppercase text-slate-400">{selBlockLabel} · Categories</div>
              {catsForBlock.map((cat) => {
                const active = selCat === cat;
                return (
                  <button
                    key={cat}
                    data-testid={`picker-category-${cat}`}
                    onMouseEnter={() => setSelCat(cat)}
                    onClick={() => { setSelCat(cat); setMobileStep("loc"); }}
                    className={`flex items-center gap-2.5 px-4 py-3 text-sm transition-colors duration-150 ${active ? "bg-blue-50 text-blue-700 font-semibold" : "text-slate-700 hover:bg-slate-50"}`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: catColor(cat) }} />
                    <span className="flex-1 text-left truncate">{catLabel(cat)}</span>
                    <span className="text-[11px] text-slate-400">{countFor(cat)}</span>
                    <ChevronRight className="w-4 h-4 opacity-50" />
                  </button>
                );
              })}
            </div>

            {/* LEVEL 3 — Locations */}
            <div className={`${mobileStep === "loc" ? "flex" : "hidden"} md:flex flex-col flex-1 overflow-y-auto slim-scroll`} data-testid="picker-locations">
              <button className="md:hidden flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-blue-600 border-b border-slate-100" onClick={() => setMobileStep("cat")}>
                <ChevronLeft className="w-4 h-4" /> {selCat ? catLabel(selCat) : "Categories"}
              </button>
              {!selCat ? (
                <div className="hidden md:flex flex-1 items-center justify-center text-center p-8">
                  <div className="text-sm text-slate-400 max-w-[220px]">Hover a category to see its locations.</div>
                </div>
              ) : locsForCat.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">No locations here.</div>
              ) : (
                <>
                  <div className="hidden md:block px-4 pt-3 pb-1 text-[10px] font-semibold tracking-widest uppercase text-slate-400">{catLabel(selCat)}</div>
                  {locsForCat.map((loc) => (
                    <button
                      key={loc.id}
                      data-testid={`location-option-${loc.id}`}
                      onClick={() => pick(loc)}
                      className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-blue-50 transition-colors duration-150 text-left"
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-display font-bold text-xs shrink-0">{loc.number}</div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-slate-900 truncate">{loc.name}</div>
                        <div className="text-xs text-slate-500 truncate flex items-center gap-1"><MapPin className="w-3 h-3" /> {loc.floorLabel}</div>
                      </div>
                    </button>
                  ))}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  ), document.body);
}
