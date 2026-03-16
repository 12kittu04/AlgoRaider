
interface FileChipProps {
  name: string;
  onRemove: () => void;
}

const EXT_COLORS: Record<string, string> = {
  PDF: "#FB923C",
  PY:  "#A78BFA",
  JS:  "#F7DF1E",
  TS:  "#3178C6",
  TSX: "#3178C6",
  JSX: "#61DAFB",
  MD:  "#10F5A0",
};

export default function FileChip({ name, onRemove }: FileChipProps) {
  const ext = name.split(".").pop()?.toUpperCase() ?? "FILE";
  const color = EXT_COLORS[ext] ?? "#00D4FF";

  return (
    <div className="filechip">
      <span className="filechip__ext" style={{ color }}>{ext}</span>
      <span className="filechip__name">
        {name.length > 20 ? name.slice(0, 17) + "..." : name}
      </span>
      <button className="filechip__remove" onClick={onRemove} aria-label="Remove file">
        ×
      </button>
    </div>
  );
}