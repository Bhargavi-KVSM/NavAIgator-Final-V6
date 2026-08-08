// Deterministic roll number -> department -> block logic (source of truth
// provided by the college). Processed fully offline by the rule engine.

export const DEPT_CODES = {
  "69": "IoT",
  "05": "CSE",
  "62": "Cyber Security",
  "33": "CSIT",
  "04": "ECE",
  "02": "EEE",
  "12": "IT",
  "66": "AIML",
  "67": "DS",
};

export const DEPT_FULL = {
  IoT: "Internet of Things (IoT)",
  CSE: "Computer Science and Engineering (CSE)",
  "Cyber Security": "Cyber Security",
  CSIT: "Computer Science and Information Technology (CSIT)",
  ECE: "Electronics and Communication (ECE)",
  EEE: "Electrical and Electronics (EEE)",
  IT: "Information Technology (IT)",
  AIML: "Artificial Intelligence and Machine Learning (AIML)",
  DS: "Data Science (DS)",
};

export const DEPT_BLOCK = {
  IoT: "Block 4",
  CSIT: "Block 4",
  IT: "Block 4",
  CSE: "Block 6",
  ECE: "Block 1",
  EEE: "Block 1",
  DS: "Block 1",
  AIML: "Block 2",
};

const YEAR_REGULAR = { "23": "4th Year", "24": "3rd Year", "25": "2nd Year", "26": "1st Year" };

// Regular: 2yr + RH + 1digit + 1letter + 2 dept digits + 2-3 roll digits.
// Lateral entry uses the digit "5" after RH (e.g. 24RH5A...), regular uses "1".
const ROLL_RE = /^(\d{2})RH(\d)([A-Z])(\d{2})(\d{2,3})$/;

export function looksLikeRoll(text) {
  const s = String(text || "").replace(/\s+/g, "").toUpperCase();
  return /\d{2}RH\d[A-Z]\d{2}\d{2,3}/.test(s);
}

export function parseRoll(raw) {
  const s = String(raw || "").replace(/\s+/g, "").toUpperCase();
  const m = s.match(ROLL_RE);
  if (!m) return { ok: false, reason: "format", raw: s };
  const [, yr, seg, , dept] = m;
  const deptName = DEPT_CODES[dept];
  if (!deptName) return { ok: false, reason: "dept", raw: s };
  const isLE = seg === "5";
  const year = isLE ? "4th Year (Lateral Entry)" : (YEAR_REGULAR[yr] || `Batch 20${yr}`);
  const block = DEPT_BLOCK[deptName] || null;
  return { ok: true, raw: s, year, isLE, deptCode: dept, deptName, deptFull: DEPT_FULL[deptName] || deptName, block };
}

// Resolve a "Block N" label to an existing navigable block id, or null.
export function blockIdForLabel(label, blocks) {
  if (!label) return null;
  const found = blocks.find((b) => b.label.toLowerCase() === label.toLowerCase());
  return found ? found.id : null;
}
