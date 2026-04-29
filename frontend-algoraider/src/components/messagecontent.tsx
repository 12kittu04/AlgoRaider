import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";
import CodeBlock from "./codeblock";
import "./MessageContent.css";

mermaid.initialize({
  startOnLoad: false,
  theme: "dark",
  themeVariables: {
    darkMode: true,
    background: "#0d0d1f",
    mainBkg: "#1a1a30",
    nodeBorder: "#6366f1",
    clusterBkg: "#12121f",
    titleColor: "#a5b4fc",
    edgeLabelBackground: "#0d0d1f",
    lineColor: "#3a3a5a",
    primaryColor: "#1a1a30",
    primaryTextColor: "#c9d1e0",
    primaryBorderColor: "#6366f1",
    secondaryColor: "#12121f",
    tertiaryColor: "#0f0f20",
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "13px",
  },
});

// ─── Mermaid Panel ────────────────────────────────────────────────────────────

function MermaidPanel({ code }: { code: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    setError(false);
    setRendered(false);
    const id = `mermaid-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    if (ref.current) {
      const cleanCode = code
  .replace(/-->\|[^|]+\|>?/g, "-->")   // remove edge labels like -->|left|>
  .replace(/style\s+\w+\s+fill:[^\n]+/g, "") // remove style lines (optional)
  .trim();
      mermaid
        .render(id, cleanCode)
        .then(({ svg }) => {
          if (ref.current) {
            ref.current.innerHTML = svg;
            // Make the SVG responsive
            const svgEl = ref.current.querySelector("svg");
            if (svgEl) {
              svgEl.style.maxWidth = "100%";
              svgEl.style.height = "auto";
            }
            setRendered(true);
          }
        })
        .catch(() => setError(true));
    }
  }, [code]);

  return (
    <div className="viz-panel">
      <div className="viz-glow-line" />

      <div className="viz-header">
        <div className="viz-header-left">
          <div className="viz-icon">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <polygon points="6,1 11,3.5 11,8.5 6,11 1,8.5 1,3.5" fill="none" stroke="#a5b4fc" strokeWidth="1.5" />
              <circle cx="6" cy="6" r="2" fill="#6366f1" />
            </svg>
          </div>
          <span className="viz-title">Algorithm Visualization</span>
        </div>
        <div className="viz-header-right">
          <span className={`viz-status-dot ${rendered ? "active" : error ? "error" : "loading"}`} />
          <span className="viz-badge">
            {error ? "Render Failed" : rendered ? "Diagram" : "Rendering…"}
          </span>
        </div>
      </div>

      <div className="viz-body">
        {error ? (
          <div className="viz-error">
            <span className="viz-error-icon">⚠</span>
            <span className="viz-error-text">Diagram could not be rendered</span>
            <pre className="viz-fallback-code">{code}</pre>
          </div>
        ) : (
          <div
            ref={ref}
            className={`viz-diagram-container ${rendered ? "viz-diagram-visible" : ""}`}
          />
        )}
      </div>

      <div className="viz-footer">
        <div className="viz-footer-left">
          <span className="viz-footer-tag">MERMAID</span>
          <span className="viz-footer-sep">·</span>
          <span className="viz-footer-tag">FLOWCHART</span>
        </div>
        <div className="viz-footer-right">
          <button
            className="viz-copy-btn"
            onClick={() => navigator.clipboard.writeText(code)}
            title="Copy diagram source"
          >
            Copy source
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Inline Text Renderer ─────────────────────────────────────────────────────

function renderInlineText(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code class=\"inline-code\">$1</code>")
    // LaTeX-style math — wrap for potential KaTeX if added later
    .replace(/\$([^$]+)\$/g, "<span class=\"math-inline\">$1</span>")
    .replace(/\n\n/g, "<br/><br/>")
    .replace(/\n/g, "<br/>");
}

// ─── MessageContent ───────────────────────────────────────────────────────────

interface MessageContentProps {
  content: string;
}

export default function MessageContent({ content }: MessageContentProps) {
  // Split on fenced code blocks, keeping the delimiters
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="message-content">
      {parts.map((part, i) => {
        if (part.startsWith("```")) {
          const langMatch = part.match(/^```(\w+)/);
          const language = langMatch ? langMatch[1].toLowerCase() : "plaintext";
          const code = part
            .replace(/^```\w*\n?/, "")
            .replace(/```$/, "")
            .trim();

          if (language === "mermaid") {
            return <MermaidPanel key={i} code={code} />;
          }

          return <CodeBlock key={i} code={code} language={language} />;
        }

        if (!part.trim()) return null;

        return (
          <span
            key={i}
            className="message-text"
            dangerouslySetInnerHTML={{ __html: renderInlineText(part) }}
          />
        );
      })}
    </div>
  );
}
