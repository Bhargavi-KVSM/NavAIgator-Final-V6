import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowRight, Navigation, MapPin, Building2, Layers, Search, Route, Smartphone,
  Globe, GraduationCap, Compass, ExternalLink, Download, Play,
  BookOpen, FlaskConical, Users, Briefcase, Presentation, Droplet, Sparkles,
} from "lucide-react";
import { CATEGORIES, BLOCKS } from "@/data/floorsData";
import block1Img from "@/assets/homeblocks/block1.jpg";
import block2Img from "@/assets/homeblocks/block2.jpg";
import block3Img from "@/assets/homeblocks/block3.jpg";
import block4Img from "@/assets/homeblocks/block4.jpg";

const iconMap = { BookOpen, FlaskConical, GraduationCap, Users, Briefcase, Presentation, Droplet };

const BLOCK_IMAGES = { b1: block1Img, b2: block2Img, b3: block3Img, b4: block4Img };
const BLOCK_HINTS = {
  b1: "Main Block · Admin & Departments",
  b2: "Library · Offices · Seminar Halls",
  b3: "Labs & Classrooms",
  b4: "Sports & Labs",
};

// Sample route used by the live hero demo (Library on Ground → CAD Center on Fourth).
const DEMO_ROUTE = "/navigate?from=G2&to=414";

const FEATURES = [
  { icon: Building2, title: "All Campus Blocks", desc: "Find your way across every block on campus." },
  { icon: Layers, title: "Every Floor Covered", desc: "Clear guidance as you move between floors." },
  { icon: Route, title: "Corridor Guided Routes", desc: "Routes always follow real corridors and never cut through rooms." },
  { icon: Smartphone, title: "Installable on Mobile", desc: "Add it to your phone and use it anywhere." },
];

const QUICK_LINKS = [
  { title: "Official Website", desc: "mallareddyecw.com", href: "https://www.mallareddyecw.com/", icon: Globe },
  { title: "BEES Examination Portal", desc: "Exam cell login", href: "https://mrecwexamcell.com/Login.aspx", icon: GraduationCap },
  { title: "Virtual Campus Tour", desc: "360° immersive walkthrough", href: "https://adv.aparna360views.com/F1LuoJFbIA/45246091p&230.46h&90t", icon: Compass },
];

// Premium, professional top down floor plan with a corridor route. Blue/white.
function IndoorNavVisual() {
  const rooms = [
    { x: 44, y: 50, w: 104, h: 132, label: "Library" },
    { x: 152, y: 50, w: 94, h: 132, label: "Seminar Hall" },
    { x: 278, y: 50, w: 138, h: 132, label: "Laboratory" },
    { x: 44, y: 218, w: 104, h: 96, label: "Classroom 101" },
    { x: 152, y: 218, w: 94, h: 96, label: "Washrooms" },
  ];
  const routeD = "M 96 200 L 330 200 L 330 255";
  return (
    <svg viewBox="0 0 460 360" className="absolute inset-0 w-full h-full">
      <defs>
        <linearGradient id="bldg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#FBFDFF" />
        </linearGradient>
      </defs>

      {/* Building shell */}
      <rect x="24" y="24" width="412" height="312" rx="18" fill="url(#bldg)" stroke="#E2E8F0" strokeWidth="2" />

      {/* Corridors */}
      <rect x="40" y="188" width="380" height="24" fill="#EEF2F7" />
      <rect x="248" y="40" width="28" height="280" fill="#EEF2F7" />
      <line x1="46" y1="200" x2="414" y2="200" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="2 7" />
      <line x1="262" y1="46" x2="262" y2="314" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="2 7" />

      {/* Rooms */}
      {rooms.map((r) => (
        <g key={r.label}>
          <rect x={r.x} y={r.y} width={r.w} height={r.h} rx="6" fill="#F8FAFC" stroke="#E6EBF2" strokeWidth="1.5" />
          <text x={r.x + r.w / 2} y={r.y + r.h / 2 + 3} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#64748B">{r.label}</text>
        </g>
      ))}

      {/* Destination room highlighted */}
      <rect x="278" y="218" width="138" height="96" rx="6" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="2" />
      <text x="347" y="269" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1D4ED8">CAD Center</text>

      {/* Door openings onto corridor */}
      <rect x="88" y="184" width="16" height="5" rx="2" fill="#3B82F6" />
      <rect x="322" y="214" width="16" height="5" rx="2" fill="#3B82F6" />

      {/* Route */}
      <path d={routeD} fill="none" stroke="#93C5FD" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
      <path d={routeD} fill="none" stroke="#3B82F6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="290">
        <animate attributeName="stroke-dashoffset" from="290" to="0" dur="5s" repeatCount="indefinite" />
      </path>
      <circle r="4.5" fill="#1D4ED8">
        <animateMotion dur="5s" repeatCount="indefinite" path={routeD} />
      </circle>

      {/* Start marker */}
      <circle cx="96" cy="200" r="13" fill="#16A34A" opacity="0.22" className="pulse-ring" />
      <circle cx="96" cy="200" r="7.5" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2.5" />

      {/* Destination pin */}
      <g>
        <circle cx="330" cy="255" r="7.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2.5" />
        <line x1="330" y1="247" x2="330" y2="233" stroke="#DC2626" strokeWidth="2.5" />
        <path d="M 330 233 L 345 238 L 330 243 Z" fill="#DC2626" />
      </g>

      {/* Floor labels */}
      <text x="40" y="42" fontSize="10" fontWeight="700" fill="#94A3B8" letterSpacing="1">GROUND FLOOR</text>
      <text x="420" y="42" textAnchor="end" fontSize="10" fontWeight="700" fill="#94A3B8" letterSpacing="1">5 FLOORS</text>

      {/* Legend */}
      <g fontSize="9.5" fontWeight="600" fill="#64748B">
        <circle cx="118" cy="328" r="4" fill="#16A34A" />
        <text x="127" y="331">Start</text>
        <rect x="176" y="326" width="16" height="4" rx="2" fill="#3B82F6" />
        <text x="197" y="331">Route</text>
        <circle cx="258" cy="328" r="4" fill="#DC2626" />
        <text x="267" y="331">Destination</text>
      </g>
    </svg>
  );
}

export default function Home() {
  const nav = useNavigate();
  const [canInstall, setCanInstall] = useState(false);
  const [installed, setInstalled] = useState(false);
  const deferredRef = useRef(null);

  useEffect(() => {
    const standalone = () =>
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      window.navigator.standalone === true;
    setInstalled(standalone());
    const onBIP = (e) => { e.preventDefault(); deferredRef.current = e; setCanInstall(true); };
    const onInstalled = () => { deferredRef.current = null; setCanInstall(false); setInstalled(true); toast.success("NavAIgator installed on your device"); };
    const mql = window.matchMedia ? window.matchMedia("(display-mode: standalone)") : null;
    const onDisplayChange = (e) => setInstalled(e.matches);
    window.addEventListener("beforeinstallprompt", onBIP);
    window.addEventListener("appinstalled", onInstalled);
    if (mql && mql.addEventListener) mql.addEventListener("change", onDisplayChange);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBIP);
      window.removeEventListener("appinstalled", onInstalled);
      if (mql && mql.removeEventListener) mql.removeEventListener("change", onDisplayChange);
    };
  }, []);

  const installApp = async () => {
    const d = deferredRef.current;
    if (d) {
      d.prompt();
      try { await d.userChoice; } catch (e) { /* ignore */ }
      deferredRef.current = null;
      setCanInstall(false);
    } else {
      toast("To install, open your browser menu and choose Add to Home screen.");
    }
  };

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
          <div className="flex items-center gap-2">
            {!installed && (
              <button
                data-testid="install-pwa-btn-header"
                onClick={installApp}
                className="hidden md:flex items-center gap-2 rounded-full border border-slate-200 bg-white text-slate-700 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50 transition-colors duration-200"
              >
                <Download className="w-4 h-4" /> Install
              </button>
            )}
            <button
              data-testid="header-start-navigation-btn"
              onClick={() => nav("/navigate")}
              className="hidden md:flex items-center gap-2 rounded-full bg-slate-900 text-white px-5 py-2.5 text-sm font-semibold hover:bg-slate-800 transition-colors duration-200"
            >
              Open Navigator <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-backdrop pointer-events-none" />
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-blue-400/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-indigo-400/10 blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-6 pt-14 pb-16 md:pt-24 md:pb-24 grid md:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold tracking-wider uppercase text-blue-700 mb-6">
              <Sparkles className="w-3.5 h-3.5" /> MRECW Campus · All Blocks
            </div>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05] text-slate-900">
              Navigate <span className="text-blue-600">MRECW</span><br />
              indoors, with<br />
              NavAIgator.
            </h2>
            <p className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              The official indoor wayfinding companion for <b>Malla Reddy Engineering College for Women</b>,
              guiding students, faculty and visitors to any classroom, laboratory, office, seminar hall or facility
              across every block and floor.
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
              {!installed && (
                <button
                  data-testid="install-pwa-btn"
                  onClick={installApp}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 px-6 py-3.5 text-sm font-semibold transition-colors duration-200"
                >
                  <Download className="w-4 h-4" /> Install NavAIgator
                </button>
              )}
            </div>
            <div className="mt-10 grid grid-cols-3 gap-6 max-w-md">
              {[
                { label: "Blocks mapped", value: "4" },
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

          {/* Hero visualization card — tap for a live sample route */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="relative"
          >
            <div
              role="button"
              tabIndex={0}
              data-testid="hero-demo-visual"
              onClick={() => nav(DEMO_ROUTE)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") nav(DEMO_ROUTE); }}
              className="cursor-pointer rounded-3xl bg-white shadow-[0_30px_60px_rgb(37,99,235,0.15)] border border-slate-200 overflow-hidden ring-2 ring-transparent hover:ring-blue-400 transition-all duration-300"
              title="Tap to preview a live route"
            >
              <div className="p-5 border-b border-slate-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center"><Search className="w-4 h-4 text-blue-600" /></div>
                <div className="flex-1">
                  <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Where to?</div>
                  <div className="text-sm font-semibold text-slate-900">CAD Center · Fourth Floor</div>
                </div>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 rounded-full px-3 py-1">2 min</span>
              </div>
              <div className="relative aspect-[4/3] bg-gradient-to-br from-slate-50 to-blue-50">
                <IndoorNavVisual />
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-slate-900/85 text-white px-3 py-1.5 text-[11px] font-semibold shadow-lg">
                  <Play className="w-3.5 h-3.5" /> Tap to preview a live route
                </div>
              </div>
              <div className="p-5 grid grid-cols-3 gap-3 text-center">
                {[
                  { l: "Distance", v: "84 m" },
                  { l: "Walk", v: "2 min" },
                  { l: "Floors", v: "G to 4" },
                ].map((x) => (
                  <div key={x.l} className="rounded-xl border border-slate-100 py-2">
                    <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">{x.l}</div>
                    <div className="font-display text-lg font-bold text-slate-900 mt-0.5">{x.v}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="floaty absolute -top-4 -right-4 bg-white rounded-2xl px-4 py-3 shadow-lg border border-slate-200 flex items-center gap-2 pointer-events-none">
              <Layers className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-semibold text-slate-700">Route across floors</span>
            </div>
            <div className="floaty absolute -bottom-4 -left-4 bg-slate-900 text-white rounded-2xl px-4 py-3 shadow-xl flex items-center gap-2 pointer-events-none">
              <MapPin className="w-4 h-4 text-blue-400" />
              <span className="text-xs font-semibold">You are here · G2 Library</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* College oriented introduction */}
      <section className="max-w-7xl mx-auto px-6 pb-4">
        <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white p-8 md:p-10 shadow-[0_20px_40px_rgb(37,99,235,0.18)]">
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-widest uppercase text-white/80">
            <GraduationCap className="w-4 h-4" /> Built for the MRECW campus
          </div>
          <p className="mt-3 font-display text-xl md:text-2xl font-bold leading-snug max-w-4xl">
            NavAIgator is designed for Malla Reddy Engineering College for Women, helping students, faculty and
            visitors quickly find classrooms, laboratories, offices, seminar halls and other facilities across all
            blocks and floors.
          </p>
        </div>
      </section>

      {/* Block showcase */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="text-xs font-semibold tracking-widest uppercase text-blue-600">Explore blocks</div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">Choose a block to begin</h3>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {BLOCKS.map((b, i) => (
            <motion.button
              key={b.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 * i }}
              data-testid={`home-block-${b.id}`}
              onClick={() => nav(`/navigate?block=${b.id}`)}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-xl transition-shadow duration-300 text-left"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <img src={BLOCK_IMAGES[b.id]} alt={`${b.label} building, MRECW`} loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/15 to-transparent" />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur px-2.5 py-1 text-[11px] font-bold text-blue-700">
                  <Building2 className="w-3.5 h-3.5" /> {b.label}
                </span>
                <div className="absolute left-3 right-3 bottom-3 flex items-end justify-between gap-2">
                  <div className="text-white min-w-0">
                    <div className="font-display font-bold text-base leading-none">{b.label}</div>
                    <div className="text-[11px] text-white/85 mt-1 truncate">{BLOCK_HINTS[b.id] || "Explore floors"}</div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-600 text-white text-xs font-semibold px-3 py-1.5 shrink-0 group-hover:gap-2 transition-all duration-200">
                    <Navigation className="w-3.5 h-3.5" /> Navigate
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Feature highlights */}
      <section className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 * i }}
                className="rounded-2xl bg-white border border-slate-200 p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-blue-600" strokeWidth={2.2} />
                </div>
                <div className="font-display font-bold text-slate-900">{f.title}</div>
                <div className="text-xs text-slate-500 mt-1 leading-relaxed">{f.desc}</div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Quick access (existing categories) */}
      <section className="max-w-7xl mx-auto px-6 py-8">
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

      {/* MRECW quick links */}
      <section className="max-w-7xl mx-auto px-6 py-8 pb-16">
        <div className="flex items-end justify-between mb-6">
          <div>
            <div className="text-xs font-semibold tracking-widest uppercase text-blue-600">MRECW resources</div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">Official quick links</h3>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {QUICK_LINKS.map((l) => {
            const Icon = l.icon;
            return (
              <a
                key={l.title}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                data-testid={`home-quicklink-${l.title.toLowerCase().replace(/[^a-z]+/g, "-").replace(/(^-|-$)/g, "")}`}
                className="group rounded-2xl bg-white border border-slate-200 p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(37,99,235,0.12)] hover:-translate-y-1 transition-all duration-300 flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-blue-600" strokeWidth={2.2} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-slate-900 flex items-center gap-1.5">{l.title} <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-colors duration-200" /></div>
                  <div className="text-xs text-slate-500 mt-0.5 truncate">{l.desc}</div>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20 mx-auto">
            <Navigation className="w-6 h-6 text-white" strokeWidth={2.5} />
          </div>
          <div className="font-display text-lg font-bold text-slate-900 mt-4">NavAIgator MRECW</div>
          <div className="text-sm text-slate-600 mt-1">Smart Indoor Navigation System</div>
          <div className="text-xs text-slate-500 mt-1">Designed for Malla Reddy Engineering College for Women</div>
        </div>
      </footer>
    </div>
  );
}
