import { useEffect, useRef } from "react";
import mermaid from "mermaid";
import CodeBlock from "./codeblock";

mermaid.initialize({ startOnLoad: false, theme: "dark" });

function MermaidBlock({ code }: { code: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      mermaid.render(`mermaid-${Date.now()}`, code)
        .then(({ svg }) => {
          if (ref.current) ref.current.innerHTML = svg;
        })
        .catch(() => {
          if (ref.current) {
            ref.current.innerHTML = `<pre style="color:#E2E8F0;background:#1a1a2e;padding:1rem;border-radius:8px;overflow:auto">${code}</pre>`;
          }
        });
    }
  }, [code]);

  return <div ref={ref} style={{ margin: "1rem 0" }} />;
}
interface MessageContentProps {
  content: string;
}

export default function MessageContent({ content }: MessageContentProps) {
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div>
      {parts.map((part, i) => {
        if (part.startsWith("```")) {
          const langMatch = part.match(/^```(\w+)/);
          const language = langMatch ? langMatch[1] : "plaintext";
          const code = part.replace(/^```\w*\n?/, "").replace(/```$/, "");

          // Render Mermaid diagrams visually
          if (language === "mermaid") {
            return <MermaidBlock key={i} code={code} />;
          }

          return <CodeBlock key={i} code={code} language={language} />;
        }

        const formatted = part
          .replace(/\*\*(.*?)\*\*/g, '<strong style="color:#E2E8F0">$1</strong>')
          .replace(/\n\n/g, "<br/><br/>")
          .replace(/\n(\d+)\.\s/g, "<br/>$1. ");

        return <span key={i} dangerouslySetInnerHTML={{ __html: formatted }} />;
      })}
    </div>
  );
}