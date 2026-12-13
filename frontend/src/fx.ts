import confetti from "canvas-confetti";

let ctx: AudioContext | null = null;
const soundOn = () => localStorage.getItem("evolved-sound") !== "off";
export function setSound(on: boolean) { try { localStorage.setItem("evolved-sound", on ? "on" : "off"); } catch {} }
export function isSoundOn() { try { return soundOn(); } catch { return true; } }

function tone(freqs: number[], dur = 0.12, type: OscillatorType = "sine", gap = 0.09) {
  try {
    if (!isSoundOn()) return;
    ctx = ctx ?? new AudioContext();
    freqs.forEach((f, i) => {
      const o = ctx!.createOscillator(), g = ctx!.createGain();
      o.type = type; o.frequency.value = f;
      const t = ctx!.currentTime + i * gap;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ctx!.destination);
      o.start(t); o.stop(t + dur + 0.02);
    });
  } catch {}
}
export const sfx = {
  right: () => tone([660, 880], 0.14, "triangle"),
  wrong: () => tone([220, 175], 0.16, "sawtooth", 0.1),
  flip: () => tone([520], 0.06, "sine"),
  win: () => tone([523, 659, 784, 1047], 0.18, "triangle", 0.11),
};

const reduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
export function celebrate(big = false) {
  if (reduced()) return;
  const colors = ["#2f7d5b", "#f2c14e", "#1c1c1a", "#c2410c", "#9ca3af"];
  confetti({ particleCount: big ? 160 : 70, spread: big ? 100 : 70, origin: { y: 0.65 }, colors, disableForReducedMotion: true });
  if (big) setTimeout(() => confetti({ particleCount: 90, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, colors }), 250);
  if (big) setTimeout(() => confetti({ particleCount: 90, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, colors }), 400);
}

export const LANG_CODE: Record<string, string> = { English: "en-IN", Hindi: "hi-IN", Telugu: "te-IN" };
export function speak(text: string, lang = "en-IN", onEnd?: () => void) {
  try {
    const s = window.speechSynthesis;
    if (!s) return false;
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = LANG_CODE[lang] ?? lang; u.rate = 1;
    const voice = s.getVoices().find((v) => v.lang === u.lang) ?? s.getVoices().find((v) => v.lang.startsWith(u.lang.slice(0, 2)));
    if (voice) u.voice = voice;
    if (onEnd) { u.onend = onEnd; u.onerror = onEnd; }
    s.speak(u);
    return true;
  } catch { return false; }
}
export function stopSpeaking() { try { window.speechSynthesis?.cancel(); } catch {} }

export function listen(onText: (t: string) => void, onEnd: () => void, lang = "en-IN"): (() => void) | null {
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SR) return null;
  const r = new SR();
  r.lang = LANG_CODE[lang] ?? lang; r.interimResults = false; r.maxAlternatives = 1;
  r.onresult = (e: any) => onText(e.results[0][0].transcript);
  r.onend = onEnd; r.onerror = onEnd;
  r.start();
  return () => r.stop();
}
