import { useState } from "react";
import { MapPin, Flag, X } from "lucide-react";
import LocationPicker from "@/components/LocationPicker";

// The field now opens a single hierarchical Block → Category → Location dialog
// (with direct text search kept at the top). Props are unchanged so the
// Navigator using <SearchBar/> for both source and destination needs no changes.
export default function SearchBar({ label, placeholder, value, onSelect, testId, icon = "pin" }) {
  const [open, setOpen] = useState(false);

  const Icon = icon === "flag" ? Flag : MapPin;
  const iconColor = icon === "flag" ? "text-red-500" : "text-emerald-600";

  return (
    <div className="relative">
      <div className="text-[10px] font-semibold tracking-widest uppercase text-slate-500 mb-1.5">{label}</div>
      <div className="relative">
        <Icon className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${iconColor} pointer-events-none z-10`} />
        <button
          type="button"
          data-testid={testId}
          onClick={() => setOpen(true)}
          className="w-full rounded-xl border border-slate-200 bg-white/95 pl-10 pr-9 py-3 text-sm text-left focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-[0_4px_16px_rgb(0,0,0,0.04)] hover:border-slate-300 transition-colors duration-150"
        >
          <span className={value ? "text-slate-900 font-medium block truncate" : "text-slate-400 block truncate"}>
            {value ? value.name : placeholder}
          </span>
        </button>
        {value && (
          <button
            data-testid={`${testId}-clear`}
            onClick={() => onSelect(null)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 z-10"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {open && (
        <LocationPicker
          label={label}
          value={value}
          onSelect={(r) => { onSelect(r); setOpen(false); }}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}
