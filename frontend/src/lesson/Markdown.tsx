import { memo, useEffect, useId, useRef, useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import "katex/dist/katex.min.css";
import { Check, Copy, Maximize2, X } from "lucide-react";
import { slug } from "./mdutil";

function textOf(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (typeof node === "object" && "props" in (node as any)) return textOf((node as any).props.children);
  return "";
}

let mermaidLoad: Promise<any> | null = null;
let mermaidTheme = "";
async function getMermaid() {
  mermaidLoad ??= import("mermaid").then((m) => m.default);
  const mermaid = await mermaidLoad;
  const dark = document.documentElement.dataset.theme === "dark";
  const theme = dark ? "dark" : "light";
  if (theme !== mermaidTheme) {
    mermaidTheme = theme;
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      fontFamily: "Inter Variable, Segoe UI, system-ui, sans-serif",
      flowchart: { curve: "basis", htmlLabels: false, nodeSpacing: 28, rankSpacing: 46, padding: 10 },
      themeVariables: dark
        ? { primaryColor: "#232623", primaryTextColor: "#ededea", primaryBorderColor: "#6b7a70", lineColor: "#8a8f8a",
            secondaryColor: "#1f2a24", tertiaryColor: "#1a1b1a", background: "#1a1b1a", fontSize: "15px",
            edgeLabelBackground: "#1a1b1a", clusterBkg: "#202220" }
        : { primaryColor: "#f4f4f1", primaryTextColor: "#1c1c1a", primaryBorderColor: "#9a9a92", lineColor: "#77776f",
            secondaryColor: "#eaf3ee", tertiaryColor: "#ffffff", background: "#ffffff", fontSize: "15px",
            edgeLabelBackground: "#ffffff", clusterBkg: "#fafaf8" },
    });
  }
  return mermaid;
}

let seq = 0;
function Mermaid({ code, streaming }: { code: string; streaming: boolean }) {
  const [svg, setSvg] = useState("");
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(false);
  const base = useId().replace(/[^a-zA-Z0-9]/g, "");
  useEffect(() => {
    let alive = true;
    const t = setTimeout(async () => {
      try {
        const mermaid = await getMermaid();
        await mermaid.parse(code);
        const { svg } = await mermaid.render(`mm${base}${++seq}`, code);
        if (alive) { setSvg(svg); setFailed(false); }
      } catch {
        document.querySelectorAll(`[id^="dmm${base}"]`).forEach((n) => n.remove());
        if (alive) setFailed(true);
      }
    }, streaming ? 700 : 0);
    return () => { alive = false; clearTimeout(t); };
  }, [code, streaming, base]);
  if (!svg && failed && !streaming) return <CodeBlock lang="text" code={code} note="This diagram couldn't be drawn, so here is its outline." />;
  if (!svg) return <div className="md-diagram loading"><span className="dots"><i /><i /><i /></span> Drawing diagram…</div>;
  return (
    <>
      <figure className="md-diagram" onClick={() => setZoom(true)} title="Click to enlarge">
        <div className="md-svg" dangerouslySetInnerHTML={{ __html: svg }} />
        <button className="md-zoom" aria-label="Enlarge diagram"><Maximize2 size={15} /></button>
      </figure>
      {zoom && (
        <div className="md-lightbox" role="dialog" aria-label="Diagram" onClick={() => setZoom(false)}>
          <button className="icon-btn" aria-label="Close"><X size={18} /></button>
          <div className="md-svg" dangerouslySetInnerHTML={{ __html: svg }} />
        </div>
      )}
    </>
  );
}

function CodeBlock({ lang, code, children, note }: { lang: string; code: string; children?: ReactNode; note?: string }) {
  const [copied, setCopied] = useState(false);
  const label = { cpp: "C++", c: "C", py: "Python", python: "Python", js: "JavaScript", ts: "TypeScript", java: "Java", sql: "SQL" }[lang] ?? (lang === "text" ? (/[+|\\/─│┌└]-{2,}|-{3,}\+|[─│┌┐└┘]/.test(code) ? "Diagram" : "Pseudocode") : lang || "Code");
  return (
    <div className={"md-code" + (lang === "text" ? " ascii" : "")}>
      <div className="md-code-head">
        <span>{note ?? label}</span>
        <button onClick={() => { navigator.clipboard?.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); }} aria-label="Copy code">
          {copied ? <Check size={14} /> : <Copy size={14} />}{copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre><code className={`hljs language-${lang}`}>{children ?? code}</code></pre>
    </div>
  );
}

export const Markdown = memo(function Markdown({ text, streaming = false }: { text: string; streaming?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="md" ref={ref}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[[rehypeKatex, { throwOnError: false, strict: false }], [rehypeHighlight, { detect: false, ignoreMissing: true }]]}
        components={{
          h2: ({ children }) => <h2 id={slug(textOf(children))}>{children}</h2>,
          h3: ({ children }) => <h3 id={slug(textOf(children))}>{children}</h3>,
          table: ({ children }) => <div className="md-table"><table>{children}</table></div>,
          a: ({ href, children }) => <a href={href} target="_blank" rel="noreferrer noopener">{children}</a>,
          img: ({ src, alt }) => src ? <figure className="md-img"><img src={String(src)} alt={alt ?? ""} loading="lazy" />{alt && <figcaption>{alt}</figcaption>}</figure> : null,
          pre: ({ children }) => <>{children}</>,
          code: ({ className, children }) => {
            const lang = /language-([\w+-]+)/.exec(className || "")?.[1];
            const raw = textOf(children).replace(/\n$/, "");
            if (!lang && !raw.includes("\n")) return <code className="md-inline">{children}</code>;
            if (lang === "pending") return <div className="md-pending"><span className="dots sm"><i /><i /><i /></span><span><b>Worked example</b> is being worked out and checked step by step. It will appear here in a moment.</span></div>;
            if (lang === "mermaid") return <Mermaid code={raw} streaming={streaming} />;
            return <CodeBlock lang={lang ?? "text"} code={raw}>{children}</CodeBlock>;
          },
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
});

