import { useState } from "react";
import "./CodeBlock.css";

interface CodeBlockProps {
  code: string;
  language?: string;
}

export default function CodeBlock({ code, language = "python" }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="codeblock">
      <div className="codeblock__header">
        <span className="codeblock__lang">{language}</span>
        <button
          onClick={handleCopy}
          className={`codeblock__copy ${copied ? "codeblock__copy--copied" : ""}`}
        >
          {copied ? "✓ Copied" : "Copy"}
        </button>
      </div>
      <pre className="codeblock__pre">
        <code>{code}</code>
      </pre>
    </div>
  );
}