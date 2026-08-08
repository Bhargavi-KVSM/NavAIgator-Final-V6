import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight, Navigation, MapPin, Building2, Layers, Search,
  BookOpen, FlaskConical, GraduationCap, Users, Briefcase, Presentation, Droplet, Sparkles,
} from "lucide-react";
import { CATEGORIES, BLOCKS } from "@/data/floorsData";

const iconMap = { BookOpen, FlaskConical, GraduationCap, Users, Briefcase, Presentation, Droplet };

// Short "what's here" line shown under each block button on the front page.
const BLOCK_HINTS = {
  b1: "Main Block · Admin & Depts",
  b2: "Library · Offices · Seminar Halls",
  b3: "Labs & Classrooms",
  b4: "Sports & Labs",
};

export default function Home() {
  const nav = useNavigate();

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Top nav */}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-white/80 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Navigation className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold tracking-tight leading-none">NavAIgator <span className="text-blue-600">MRECW</span></h1>
              <p className="text-xs text-slate-500 leading-none mt-1">Smart Indoor Navigation System</p>
            </div>
          </div>
          <button
            data-testid="header-start-navigation-btn"
            onClick={() => nav("/navigate")}
            className="hidden md:flex items-center gap-2 rounded-full bg-slate-900 text-white px-5 py-2.5 text-sm font-semibold hover:bg-slate-800 transition-colors duration-200"
          >
            Open Navigator <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-backdrop pointer-events-none" />
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-blue-400/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-indigo-400/10 blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-6 pt-16 pb-20 md:pt-24 md:pb-28 grid md:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold tracking-wider uppercase text-blue-700 mb-6">
              <Sparkles className="w-3.5 h-3.5" /> MRECW Campus · All Blocks
            </div>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05] text-slate-900">
              Navigate <span className="text-blue-600">MRECW</span><br />
              with NavAIgator<br />
              — indoors.
            </h2>
            <p className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              NavAIgator MRECW helps students, staff and visitors find any classroom, laboratory, office, seminar hall or facility
              across <b>all blocks of Malla Reddy Engineering College for Women</b> using intelligent multi-block indoor routing.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                data-testid="hero-start-navigation-btn"
                onClick={() => nav("/navigate")}
                className="group inline-flex items-center gap-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 text-sm font-semibold shadow-lg shadow-blue-500/25 transition-colors duration-200"
              >
                <Navigation className="w-4 h-4" /> Start Navigation
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </button>
            </div>
            <div className="mt-6">
              <div className="text-xs font-semibold tracking-widest uppercase text-slate-500 mb-2">Explore blocks</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-xl">
                {BLOCKS.map((b) => (
                  <button
                    key={b.id}
                    data-testid={`hero-explore-${b.id}`}
                    onClick={() => nav(`/navigate?block=${b.id}`)}
                    className="group text-left rounded-2xl bg-white border border-slate-200 hover:border-blue-300 px-3.5 py-3 shadow-sm hover:shadow-md transition-shadow duration-200"
                  >
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-blue-600 shrink-0" />
                      <span className="text-sm font-semibold text-slate-900">{b.label}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1 leading-snug">{BLOCK_HINTS[b.id] || "Explore floors"}</div>
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-6 max-w-md">
              {[
                { label: "Floors mapped", value: "5" },
                { label: "Rooms indexed", value: "80+" },
                { label: "Offline", value: "PWA" },
              ].map((s) => (
                <div key={s.label}>
                  <div className="font-display text-2xl font-bold text-slate-900">{s.value}</div>
                  <div className="text-xs text-slate-500 mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Hero card mock */}
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.15 }} className="relative">
            <div className="rounded-3xl bg-white shadow-[0_30px_60px_rgb(37,99,235,0.15)] border border-slate-200 overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center"><Search className="w-4 h-4 text-blue-600" /></div>
                <div className="flex-1">
                  <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Where to?</div>
                  <div className="text-sm font-semibold text-slate-900">CAD Center · Fourth Floor</div>
                </div>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 rounded-full px-3 py-1">2 min</span>
              </div>
              <div className="relative aspect-[4/3] bg-gradient-to-br from-slate-50 to-blue-50">
                <svg viewBox="0 0 400 300" className="absolute inset-0 w-full h-full">
                  <rect x="30" y="30" width="340" height="240" fill="#fff" stroke="#E2E8F0" strokeWidth="2" rx="10" />
                  <rect x="80" y="80" width="240" height="140" fill="#F1F5F9" stroke="#CBD5E1" strokeDasharray="4 4" rx="6" />
                  <path d="M 60 250 L 60 100 L 200 100 L 200 60 L 340 60" fill="none" stroke="#3B82F6" strokeWidth="4" strokeLinecap="round" strokeDasharray="600" strokeDashoffset="0">
                    <animate attributeName="stroke-dashoffset" from="600" to="0" dur="2.5s" repeatCount="indefinite" />
                  </path>
                  <circle cx="60" cy="250" r="9" fill="#16A34A" />
                  <circle cx="60" cy="250" r="14" fill="#16A34A" opacity="0.25" className="pulse-ring" />
                  <circle cx="340" cy="60" r="9" fill="#DC2626" />
                </svg>
              </div>
              <div className="p-5 grid grid-cols-3 gap-3 text-center">
                {[
                  { l: "Distance", v: "84 m" },
                  { l: "Walk", v: "2 min" },
                  { l: "Floors", v: "G → 4" },
                ].map((x) => (
                  <div key={x.l} className="rounded-xl border border-slate-100 py-2">
                    <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">{x.l}</div>
                    <div className="font-display text-lg font-bold text-slate-900 mt-0.5">{x.v}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="floaty absolute -top-4 -right-4 bg-white rounded-2xl px-4 py-3 shadow-lg border border-slate-200 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-semibold text-slate-700">Multi-floor A* routing</span>
            </div>
            <div className="floaty absolute -bottom-4 -left-4 bg-slate-900 text-white rounded-2xl px-4 py-3 shadow-xl flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-400" />
              <span className="text-xs font-semibold">You are here · G2 Library</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Quick access */}
      <section className="max-w-7xl mx-auto px-6 pb-24">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="text-xs font-semibold tracking-widest uppercase text-blue-600">Quick access</div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">{"Explore what's inside MRECW"}</h3>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {CATEGORIES.map((c, i) => {
            const Icon = iconMap[c.icon] || MapPin;
            return (
              <motion.button
                key={c.key}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 * i }}
                data-testid={`home-category-${c.key.toLowerCase().replace(/\s+/g, "-")}`}
                onClick={() => nav(`/navigate?category=${encodeURIComponent(c.key)}`)}
                className="group text-left rounded-2xl bg-white border border-slate-200 p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-[0_20px_40px_rgb(37,99,235,0.12)] transition-transform duration-300"
              >
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4" style={{ background: `${c.color}15` }}>
                  <Icon className="w-5 h-5" style={{ color: c.color }} strokeWidth={2.2} />
                </div>
                <div className="font-semibold text-slate-900">{c.label}</div>
                <div className="text-xs text-slate-500 mt-1">Find nearest {c.label.toLowerCase()}</div>
                <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-blue-600 group-hover:gap-2 transition-all duration-200">
                  Navigate <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-slate-500">
          <div>© {new Date().getFullYear()} NavAIgator MRECW — Demonstration for Malla Reddy Engineering College for Women</div>
          <div className="flex items-center gap-2"><Sparkles className="w-3.5 h-3.5 text-blue-600" /> Fully offline · Progressive Web App</div>
        </div>
      </footer>
    </div>
  );
}
