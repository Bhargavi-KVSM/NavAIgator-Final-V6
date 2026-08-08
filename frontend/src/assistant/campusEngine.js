// Offline rule-based campus engine — PRIMARY assistant. Answers campus queries
// locally with no network. Returns { handled, text, actions } where actions are
// [{ label, kind: "navigate", to }] that deep-link into the EXISTING navigator.
import { BLOCKS, floorsOfBlock, getSearchableRooms } from "@/data/floorsData";
import { looksLikeRoll, parseRoll, blockIdForLabel } from "@/assistant/rollNumber";

const CATEGORY_WORDS = {
  library: "Library",
  lab: "Laboratory",
  laboratory: "Laboratory",
  labs: "Laboratory",
  class: "Classroom",
  classroom: "Classroom",
  washroom: "Washroom",
  toilet: "Washroom",
  restroom: "Washroom",
  seminar: "Seminar Hall",
  office: "Faculty",
  faculty: "Faculty",
  staff: "Faculty",
  admin: "Administration",
  administration: "Administration",
  principal: "Administration",
};

const rooms = () => getSearchableRooms();

function rollAnswer(text) {
  const p = parseRoll(text);
  if (!p.ok) {
    return {
      handled: true,
      text: "I couldn't identify the department from this roll number. Please check the roll number and try again.",
      actions: [],
    };
  }
  const blockId = blockIdForLabel(p.block, BLOCKS);
  const lines = [
    `Roll number: ${p.raw}`,
    `Year: ${p.year}`,
    `Department: ${p.deptFull}`,
    `Block: ${p.block}`,
    "",
    `${p.deptName} students are located in ${p.block}.`,
  ];
  const actions = [];
  if (blockId) {
    actions.push({ label: `Navigate to ${p.block}`, kind: "navigate", to: `/navigate?block=${blockId}` });
  } else {
    lines.push("");
    lines.push(`(${p.block} isn't part of the indoor map yet, so I can't route inside it.)`);
  }
  return { handled: true, text: lines.join("\n"), student: p, actions };
}

const STOPWORDS = new Set([
  "is", "in", "on", "of", "to", "the", "a", "an", "are", "and", "for", "do", "does",
  "can", "with", "from", "at", "my", "me", "it", "this", "that", "why", "how", "what",
  "who", "when", "where", "which", "was", "were", "be", "been", "you", "your", "i", "am",
]);

function findRooms(q) {
  const s = q.toLowerCase().trim();
  return rooms()
    .map((r) => {
      const hay = `${r.number} ${r.name} ${r.category} ${r.keywords.join(" ")} ${r.blockLabel} ${r.floorLabel}`.toLowerCase();
      let score = 0;
      if (`${r.name}`.toLowerCase() === s) score += 100;
      if (`${r.number}`.toLowerCase() === s) score += 90;
      if (s.length >= 3 && hay.includes(s)) score += 40;
      s.split(/\s+/).forEach((w) => { if (w.length >= 3 && !STOPWORDS.has(w) && hay.includes(w)) score += 8; });
      return { r, score };
    })
    .filter((x) => x.score >= 16)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((x) => x.r);
}

export function campusAnswer(text, ctx = {}) {
  const raw = String(text || "").trim();
  if (!raw) return { handled: true, text: "Ask me about a room, a block, or type your roll number.", actions: [] };
  const q = raw.toLowerCase();

  // 1) Roll number (deterministic, local only)
  if (looksLikeRoll(raw)) return rollAnswer(raw);

  // 2) "my block / my department"
  if (/(my|which)\s+(block|department|dept)/.test(q) || /where\s+am\s+i/.test(q)) {
    const s = ctx.student;
    if (s && s.ok) {
      const blockId = blockIdForLabel(s.block, BLOCKS);
      return {
        handled: true,
        text: `You are a ${s.year} ${s.deptName} student. Your department is in ${s.block}.`,
        actions: blockId ? [{ label: `Navigate to ${s.block}`, kind: "navigate", to: `/navigate?block=${blockId}` }] : [],
      };
    }
    return { handled: true, text: "Tell me your roll number (for example 23RH1A6957) and I'll find your block.", actions: [] };
  }

  // 3) Quick links
  if (/website|official site|college site/.test(q))
    return { handled: true, text: "Here is the official MRECW website.", actions: [{ label: "Open Official Website", kind: "external", to: "https://www.mallareddyecw.com/" }] };
  if (/exam|bees|result|portal|hall ?ticket/.test(q))
    return { handled: true, text: "You can use the BEES examination portal.", actions: [{ label: "Open Examination Portal", kind: "external", to: "https://mrecwexamcell.com/Login.aspx" }] };
  if (/virtual|360|campus tour|tour/.test(q))
    return { handled: true, text: "Take the 360° virtual campus tour.", actions: [{ label: "Open Virtual Tour", kind: "external", to: "https://adv.aparna360views.com/F1LuoJFbIA/45246091p&230.46h&90t" }] };

  // 4) Help / capabilities
  if (/^(hi|hello|hey|help|what can you do|start)\b/.test(q))
    return {
      handled: true,
      text: "I can guide you around MRECW. Try:\n• Type your roll number to find your block\n• Ask where a room is (for example \"Library\" or \"Lab 203\")\n• Ask about a block (for example \"floors in Block 2\")",
      actions: [],
    };

  // 5) Block information
  const blockMatch = q.match(/block\s*([1-4])/);
  if (blockMatch && /(floor|how many|what|info|about|room)/.test(q)) {
    const id = `b${blockMatch[1]}`;
    const b = BLOCKS.find((x) => x.id === id);
    if (b) {
      const fl = floorsOfBlock(id);
      const count = rooms().filter((r) => r.block === id).length;
      return {
        handled: true,
        text: `${b.label} has ${fl.length} floor(s): ${fl.map((f) => f.label).join(", ")}. About ${count} locations are indexed here.`,
        actions: [{ label: `Open ${b.label}`, kind: "navigate", to: `/navigate?block=${id}` }],
      };
    }
  }

  // 6) Category shortcuts (nearest library / washroom / lab ...)
  for (const [word, cat] of Object.entries(CATEGORY_WORDS)) {
    if (new RegExp(`\\b${word}\\b`).test(q) && findRooms(raw).length === 0) {
      return {
        handled: true,
        text: `Opening ${cat.toLowerCase()} locations in the navigator.`,
        actions: [{ label: `Show ${cat}`, kind: "navigate", to: `/navigate?category=${encodeURIComponent(cat)}` }],
      };
    }
  }

  // 7) Place / room search
  const matches = findRooms(raw);
  if (matches.length) {
    const top = matches[0];
    const extra = matches.slice(1, 4);
    let t = `${top.name} is in ${top.blockLabel}, ${top.floorLabel}.`;
    if (extra.length) t += `\nAlso found: ${extra.map((r) => `${r.name} (${r.floorLabel})`).join(", ")}.`;
    return {
      handled: true,
      text: t,
      actions: [
        { label: `Navigate to ${top.name}`, kind: "navigate", to: `/navigate?to=${top.id}` },
        ...extra.map((r) => ({ label: r.name, kind: "navigate", to: `/navigate?to=${r.id}` })),
      ],
    };
  }

  // Not understood locally -> allow Gemini fallback
  return { handled: false, text: "", actions: [] };
}
