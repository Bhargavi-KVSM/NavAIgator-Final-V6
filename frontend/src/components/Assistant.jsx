import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Bot, X, Send, Mic, Volume2, VolumeX, Navigation, ExternalLink, Sparkles, GraduationCap } from "lucide-react";
import { campusAnswer } from "@/assistant/campusEngine";

const I18N = {
  en: { name: "English", title: "NavAIgator Assistant", ph: "Ask about a room, block, or roll number…",
    greetM: "Good morning! ", greetA: "Good afternoon! ", greetE: "Good evening! ",
    intro: "I'm your MRECW campus guide. Type your roll number to find your block, or ask where a room is.",
    listening: "Listening…", none: "I couldn't find that information. Please try asking about a campus location, room, block, floor, facility, or navigation.",
    chips: { roll: "Find my block", library: "Library", washroom: "Nearest washroom", exam: "Exam portal", help: "What can you do?" } },
  te: { name: "తెలుగు", title: "NavAIgator సహాయకుడు", ph: "గది, బ్లాక్ లేదా రోల్ నంబర్ అడగండి…",
    greetM: "శుభోదయం! ", greetA: "శుభ మధ్యాహ్నం! ", greetE: "శుభ సాయంత్రం! ",
    intro: "నేను మీ MRECW క్యాంపస్ గైడ్. మీ బ్లాక్ తెలుసుకోవడానికి రోల్ నంబర్ టైప్ చేయండి.",
    listening: "వింటున్నాను…", none: "ఆ సమాచారం దొరకలేదు. దయచేసి గది, బ్లాక్, ఫ్లోర్ లేదా నావిగేషన్ గురించి అడగండి.",
    chips: { roll: "నా బ్లాక్", library: "లైబ్రరీ", washroom: "వాష్‌రూమ్", exam: "ఎగ్జామ్ పోర్టల్", help: "ఏం చేయగలవు?" } },
  hi: { name: "हिन्दी", title: "NavAIgator सहायक", ph: "कमरा, ब्लॉक या रोल नंबर पूछें…",
    greetM: "सुप्रभात! ", greetA: "नमस्कार! ", greetE: "शुभ संध्या! ",
    intro: "मैं आपका MRECW कैंपस गाइड हूँ। अपना ब्लॉक जानने के लिए रोल नंबर टाइप करें।",
    listening: "सुन रहा हूँ…", none: "वह जानकारी नहीं मिली। कृपया कमरा, ब्लॉक, फ्लोर या नेविगेशन के बारे में पूछें।",
    chips: { roll: "मेरा ब्लॉक", library: "लाइब्रेरी", washroom: "नज़दीकी वॉशरूम", exam: "परीक्षा पोर्टल", help: "आप क्या कर सकते हैं?" } },
};
const SPEECH_LANG = { en: "en-IN", te: "te-IN", hi: "hi-IN" };

function greeting(t) {
  const h = new Date().getHours();
  return (h < 12 ? t.greetM : h < 17 ? t.greetA : t.greetE) + t.intro;
}

export default function Assistant() {
  const nav = useNavigate();
  const location = useLocation();
  const visible = location.pathname === "/" || location.pathname === "/navigate";

  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState("en");
  const [voiceOn, setVoiceOn] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [student, setStudent] = useState(null);
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef(null);
  const recRef = useRef(null);
  const t = I18N[lang];

  useEffect(() => {
    // Seed greeting when first opened / language changes
    if (open) setMessages((m) => (m.length ? m : [{ role: "bot", text: greeting(t) }]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages, open]);

  const speak = (text) => {
    if (!voiceOn || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = SPEECH_LANG[lang] || "en-IN";
      u.rate = 0.98;
      window.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  };

  const pushBot = (text, actions = []) => {
    setMessages((m) => [...m, { role: "bot", text, actions }]);
    speak(text);
  };

  const runQuery = async (raw) => {
    const text = String(raw || "").trim();
    if (!text) return;
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");

    const res = campusAnswer(text, { student });
    if (res.student && res.student.ok) setStudent(res.student);

    if (res.handled) {
      pushBot(res.text, res.actions);
      return;
    }
    // Gemini fallback (optional). Never breaks the app.
    setBusy(true);
    try {
      const r = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/assistant/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text, lang }),
      });
      const data = await r.json();
      if (data && data.answer) pushBot(data.answer);
      else pushBot(t.none);
    } catch (e) {
      pushBot(t.none);
    } finally {
      setBusy(false);
    }
  };

  const onChip = (key) => {
    if (key === "roll") { setInput(""); pushBot(lang === "en" ? "Sure! Please type your roll number (for example 23RH1A6957)." : t.intro); return; }
    if (key === "library") return runQuery("library");
    if (key === "washroom") return runQuery("nearest washroom");
    if (key === "exam") return runQuery("exam portal");
    if (key === "help") return runQuery("help");
  };

  const startMic = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = SPEECH_LANG[lang] || "en-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => { const txt = e.results[0][0].transcript; setListening(false); runQuery(txt); };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    try { rec.start(); } catch (e) { setListening(false); }
  };

  const doAction = (a) => {
    if (a.kind === "external") { window.open(a.to, "_blank", "noopener,noreferrer"); return; }
    if (a.kind === "navigate") { setOpen(false); nav(a.to); }
  };

  const micAvailable = useMemo(() => !!(window.SpeechRecognition || window.webkitSpeechRecognition), []);

  if (!visible) return null;

  return (
    <>
      {/* Floating launcher */}
      {!open && (
        <button
          data-testid="assistant-launcher"
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-[80] w-14 h-14 rounded-full bg-gradient-to-br from-blue-600 to-indigo-500 text-white shadow-[0_10px_30px_rgba(37,99,235,0.45)] flex items-center justify-center hover:scale-105 transition-transform duration-200"
          title="NavAIgator Assistant"
        >
          <Bot className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-white" />
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-[80] flex items-end sm:items-end sm:justify-end p-0 sm:p-5 pointer-events-none">
          <div
            data-testid="assistant-panel"
            className="pointer-events-auto w-full sm:w-[400px] h-[82vh] sm:h-[600px] bg-white sm:rounded-3xl rounded-t-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center"><Sparkles className="w-5 h-5" /></div>
              <div className="flex-1 min-w-0">
                <div className="font-display font-bold leading-none">{t.title}</div>
                <div className="text-[11px] text-white/80 mt-1 truncate">
                  {student && student.ok ? `${student.deptName} · ${student.block}` : "Offline campus guide"}
                </div>
              </div>
              <select
                data-testid="assistant-lang"
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="bg-white/15 text-white text-xs rounded-lg px-2 py-1.5 border border-white/20 focus:outline-none"
              >
                {Object.entries(I18N).map(([k, v]) => <option key={k} value={k} className="text-slate-900">{v.name}</option>)}
              </select>
              <button data-testid="assistant-voice-toggle" onClick={() => setVoiceOn((v) => !v)} className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center" title="Voice replies">
                {voiceOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button data-testid="assistant-close" onClick={() => setOpen(false)} className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto slim-scroll p-4 space-y-3 bg-slate-50">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    data-testid={`assistant-msg-${m.role}`}
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-line ${m.role === "user" ? "bg-blue-600 text-white rounded-br-md" : "bg-white border border-slate-200 text-slate-800 rounded-bl-md"}`}
                  >
                    {m.text}
                    {m.actions && m.actions.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {m.actions.map((a, j) => (
                          <button
                            key={j}
                            data-testid="assistant-action"
                            onClick={() => doAction(a)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1.5 text-xs font-semibold hover:bg-blue-100 transition-colors duration-150"
                          >
                            {a.kind === "external" ? <ExternalLink className="w-3.5 h-3.5" /> : <Navigation className="w-3.5 h-3.5" />}
                            {a.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {busy && <div className="text-xs text-slate-400 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" /> thinking…</div>}
            </div>

            {/* Quick chips */}
            <div className="px-3 pt-2 flex flex-wrap gap-2 bg-white border-t border-slate-100">
              {Object.entries(t.chips).map(([k, label]) => (
                <button key={k} data-testid={`assistant-chip-${k}`} onClick={() => onChip(k)} className="rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 px-3 py-1.5 text-xs font-medium flex items-center gap-1 transition-colors duration-150">
                  {k === "roll" && <GraduationCap className="w-3.5 h-3.5 text-blue-600" />}{label}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="p-3 bg-white flex items-center gap-2">
              {micAvailable && (
                <button data-testid="assistant-mic" onClick={startMic} className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors duration-150 ${listening ? "bg-red-50 text-red-600 border border-red-200" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`} title="Speak">
                  <Mic className="w-4 h-4" />
                </button>
              )}
              <input
                data-testid="assistant-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") runQuery(input); }}
                placeholder={listening ? t.listening : t.ph}
                className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button data-testid="assistant-send" onClick={() => runQuery(input)} className="w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shrink-0 transition-colors duration-150">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
