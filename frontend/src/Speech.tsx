import { useState, useRef, useEffect } from "react";
import { Volume2, Mic } from "lucide-react";
type Recognition = {
  lang: string;
  start: () => void;
  abort: () => void;
  onresult: ((e: { results: { transcript: string }[][] }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};
export function Speech({
  question,
  append,
}: {
  question: string;
  append: (text: string) => void;
}) {
  const [status, set] = useState(""),
    rec = useRef<Recognition | null>(null);
  useEffect(
    () => () => {
      rec.current?.abort();
      window.speechSynthesis?.cancel();
    },
    [question],
  );
  const w = window as Window & {
    SpeechRecognition?: new () => Recognition;
    webkitSpeechRecognition?: new () => Recognition;
  };
  const R = w.SpeechRecognition || w.webkitSpeechRecognition;
  return (
    <div>
      <div className="actions">
        {"speechSynthesis" in window && (
          <button
            type="button"
            className="secondary"
            onClick={() => {
              window.speechSynthesis.cancel();
              window.speechSynthesis.speak(
                new SpeechSynthesisUtterance(question),
              );
            }}
          >
            <Volume2 size={16} /> Read question
          </button>
        )}
        {R && (
          <button
            type="button"
            className="secondary"
            onClick={() => {
              if (rec.current) {
                rec.current.abort();
                return;
              }
              const recognition = new R();
              rec.current = recognition;
              recognition.lang = "en-US";
              recognition.onresult = (e) => append(e.results[0][0].transcript);
              recognition.onerror = () =>
                set("Voice input unavailable. Type your response below.");
              recognition.onend = () => {
                rec.current = null;
                set((s) => (s === "Listening…" ? "" : s));
              };
              try {
                recognition.start();
                set("Listening…");
              } catch {
                rec.current = null;
                set("Use text input to continue.");
              }
            }}
          >
            <Mic size={16} />{" "}
            {status === "Listening…" ? "Stop listening" : "Dictate answer"}
          </button>
        )}
      </div>
      {status && <small role="status">{status}</small>}
    </div>
  );
}
