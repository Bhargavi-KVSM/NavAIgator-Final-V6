// Browser Speech Synthesis wrapper
let isMuted = false;

export function speak(text) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  if (isMuted) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1;
    utter.pitch = 1;
    utter.lang = "en-US";
    window.speechSynthesis.speak(utter);
  } catch (e) {
    // ignore
  }
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

export function setMuted(v) { isMuted = v; if (v) stopSpeaking(); }
export function getMuted() { return isMuted; }
