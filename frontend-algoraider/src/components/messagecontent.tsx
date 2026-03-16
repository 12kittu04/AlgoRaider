import CodeBlock from "./codeblock";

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