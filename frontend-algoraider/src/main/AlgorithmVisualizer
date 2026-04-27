import { useState, useRef, useEffect, useCallback } from "react";

// ── Types ──────────────────────────────────────────────
interface VizStep {
  arr: number[];
  hi: number[];
  pivot: number[];
  sorted: number[];
  subarray?: number[];
  type: string;
  desc: string;
  detail: string;
  code: string;
  badge: string;
  badgeCls: string;
  log: "compare" | "swap" | "sorted" | "merge" | "info";
}

interface AlgoDefinition {
  name: string;
  time: string;
  space: string;
  generate: (arr: number[]) => VizStep[];
}

// ── Styles (CSS-in-JS via style tag) ──────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600;700&family=Syne:wght@700;800&display=swap');
  :root {
    --bg: #0A0E1A; --sidebar: #0D1120; --card: #111827; --card2: #151E30;
    --border: #1E2D45; --border2: #253550; --accent: #00D4FF; --accent2: #0EA5E9;
    --green: #10F5A0; --purple: #A78BFA; --orange: #FB923C; --red: #F87171;
    --yellow: #FCD34D; --text: #E2E8F0; --muted: #64748B; --input: #0F172A;
    --font: 'DM Sans', sans-serif; --mono: 'JetBrains Mono', monospace;
  }
  .viz-root * { box-sizing: border-box; margin: 0; padding: 0; font-family: var(--font); }
  .viz-root { background: var(--bg); color: var(--text); height: 100vh; display: flex; flex-direction: column; overflow: hidden; }
  .viz-root ::-webkit-scrollbar { width: 4px; height: 4px; }
  .viz-root ::-webkit-scrollbar-track { background: transparent; }
  .viz-root ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }
  @keyframes fadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
  .viz-header { display:flex; align-items:center; gap:16px; padding:14px 24px; background:var(--sidebar); border-bottom:1px solid var(--border); flex-shrink:0; }
  .viz-header h2 { font-size:16px; font-weight:700; }
  .viz-header p { font-size:12px; color:var(--muted); }
  .algo-select { background:var(--input); border:1.5px solid var(--border); color:var(--text); border-radius:10px; padding:7px 14px; font-size:14px; font-family:var(--font); transition:all .2s; cursor:pointer; }
  .algo-select:focus { outline:none; border-color:var(--accent2); }
  .viz-body { flex:1; overflow:hidden; display:flex; flex-direction:column; padding:20px; gap:16px; }
  .viz-main { flex:1; display:grid; grid-template-columns:1fr 300px; gap:16px; min-height:0; }
  .array-stage { background:var(--card); border:1px solid var(--border); border-radius:16px; padding:24px; display:flex; flex-direction:column; }
  .stage-label { font-size:10px; color:var(--muted); font-weight:700; letter-spacing:.08em; margin-bottom:16px; }
  .array-container { flex:1; display:flex; align-items:flex-end; justify-content:center; gap:5px; min-height:180px; }
  .array-bar { display:flex; flex-direction:column; align-items:center; gap:4px; transition:all .4s cubic-bezier(.4,0,.2,1); position:relative; }
  .bar-rect { width:42px; border-radius:6px 6px 0 0; transition:all .35s ease; position:relative; display:flex; align-items:flex-start; justify-content:center; padding-top:5px; }
  .bar-value { font-size:11px; font-weight:700; font-family:var(--mono); color:rgba(255,255,255,.85); }
  .bar-index { font-size:10px; color:var(--muted); font-family:var(--mono); }
  .bar-default { background:linear-gradient(to top,#1E3A52,#253F5C); }
  .bar-comparing { background:linear-gradient(to top,#854D0E,#CA8A04); box-shadow:0 0 16px rgba(202,138,4,.4); }
  .bar-pivot { background:linear-gradient(to top,#5B21B6,#7C3AED); box-shadow:0 0 16px rgba(124,58,237,.4); }
  .bar-sorted { background:linear-gradient(to top,#065F46,#059669); box-shadow:0 0 12px rgba(5,150,105,.3); }
  .bar-swapping { background:linear-gradient(to top,#9F1239,#E11D48); box-shadow:0 0 16px rgba(225,29,72,.4); }
  .ptr { position:absolute; bottom:-22px; left:50%; transform:translateX(-50%); font-size:10px; font-weight:700; font-family:var(--mono); white-space:nowrap; }
  .ptr-i { color:var(--orange); }
  .ptr-j { color:var(--purple); }
  .ptr-mid { color:var(--accent); }
  .legend { display:flex; gap:12px; flex-wrap:wrap; margin-top:16px; padding-top:14px; border-top:1px solid var(--border); }
  .legend-item { display:flex; align-items:center; gap:6px; font-size:11px; color:var(--muted); }
  .legend-dot { width:12px; height:12px; border-radius:3px; }
  .step-panel { background:var(--card); border:1px solid var(--border); border-radius:16px; padding:18px; display:flex; flex-direction:column; gap:12px; overflow-y:auto; }
  .step-badge { display:inline-flex; align-items:center; gap:6px; padding:4px 12px; border-radius:20px; font-size:10px; font-weight:700; letter-spacing:.07em; }
  .badge-compare { background:rgba(202,138,4,.15); color:var(--yellow); }
  .badge-swap { background:rgba(225,29,72,.15); color:var(--red); }
  .badge-sorted { background:rgba(5,150,105,.15); color:var(--green); }
  .badge-pivot { background:rgba(124,58,237,.15); color:var(--purple); }
  .badge-merge { background:rgba(14,165,233,.15); color:var(--accent2); }
  .badge-divide { background:rgba(251,146,60,.15); color:var(--orange); }
  .badge-info { background:rgba(100,116,139,.15); color:var(--muted); }
  .step-desc { font-size:13px; color:var(--text); line-height:1.6; }
  .step-detail { font-size:12px; color:var(--muted); line-height:1.55; }
  .step-code { font-family:var(--mono); font-size:11px; background:#050A14; border:1px solid var(--border); border-radius:8px; padding:10px 12px; color:#CBD5E1; line-height:1.7; white-space:pre-wrap; }
  .complexity-row { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
  .complexity-chip { padding:10px; border-radius:10px; background:var(--card2); border:1px solid var(--border); text-align:center; }
  .cc-label { font-size:9px; color:var(--muted); font-weight:700; letter-spacing:.08em; margin-bottom:3px; }
  .cc-val { font-size:14px; font-weight:700; font-family:var(--mono); color:var(--accent); }
  .step-log { max-height:130px; overflow-y:auto; display:flex; flex-direction:column; gap:3px; }
  .log-entry { font-size:10px; padding:4px 8px; border-radius:5px; font-family:var(--mono); border-left:3px solid; }
  .log-compare { border-color:var(--yellow); color:#A0916B; background:rgba(202,138,4,.05); }
  .log-swap { border-color:var(--red); color:#A06070; background:rgba(225,29,72,.05); }
  .log-sorted { border-color:var(--green); color:#5A9A7A; background:rgba(5,150,105,.05); }
  .log-info { border-color:var(--muted); color:var(--muted); background:rgba(100,116,139,.05); }
  .log-merge { border-color:var(--accent2); color:#5A9AB0; background:rgba(14,165,233,.05); }
  .viz-controls { display:flex; align-items:center; justify-content:center; gap:10px; flex-shrink:0; flex-wrap:wrap; }
  .ctrl-btn { background:var(--card); border:1px solid var(--border); color:var(--text); border-radius:10px; padding:9px 16px; font-size:13px; font-weight:600; cursor:pointer; transition:all .2s; display:flex; align-items:center; gap:6px; font-family:var(--font); }
  .ctrl-btn:hover:not(:disabled) { border-color:var(--accent2); color:var(--accent); }
  .ctrl-btn:disabled { opacity:.35; cursor:default; }
  .ctrl-btn-primary { background:linear-gradient(135deg,var(--accent2),var(--accent)); border:none; color:#fff; border-radius:10px; padding:9px 20px; font-size:13px; font-weight:700; cursor:pointer; font-family:var(--font); transition:filter .2s; }
  .ctrl-btn-primary:hover { filter:brightness(1.1); }
  .ctrl-btn-pause { background:linear-gradient(135deg,#7C3AED,#A855F7); border:none; color:#fff; border-radius:10px; padding:9px 20px; font-size:13px; font-weight:700; cursor:pointer; font-family:var(--font); }
  .speed-slider { -webkit-appearance:none; width:80px; height:4px; border-radius:4px; background:var(--border); cursor:pointer; }
  .speed-slider::-webkit-slider-thumb { -webkit-appearance:none; width:14px; height:14px; border-radius:50%; background:var(--accent2); }
  .step-counter { font-size:12px; color:var(--muted); font-family:var(--mono); min-width:90px; text-align:center; }
`;

// ── Algorithm Generators ──────────────────────────────
function genBubble(arr: number[]): VizStep[] {
  const a = [...arr], steps: VizStep[] = [], n = a.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      steps.push({ arr: [...a], hi: [j, j + 1], pivot: [], sorted: Array.from({ length: i }, (_, x) => n - 1 - x), type: "compare",
        desc: `Comparing <b>a[${j}] = ${a[j]}</b> with <b>a[${j + 1}] = ${a[j + 1]}</b>`,
        detail: a[j] > a[j + 1] ? `${a[j]} > ${a[j + 1]} → swap needed` : `${a[j]} ≤ ${a[j + 1]} → no swap needed`,
        code: `if a[${j}] > a[${j + 1}]:\n    swap(a[${j}], a[${j + 1}])`,
        badge: "COMPARE", badgeCls: "badge-compare", log: "compare" });
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        steps.push({ arr: [...a], hi: [j, j + 1], pivot: [], sorted: Array.from({ length: i }, (_, x) => n - 1 - x), type: "swap",
          desc: `Swapping <b>${a[j + 1]}</b> and <b>${a[j]}</b>`,
          detail: `Position ${j} ← ${a[j]}, Position ${j + 1} ← ${a[j + 1]}`,
          code: `a[${j}], a[${j + 1}] = a[${j + 1}], a[${j}]`,
          badge: "SWAP ↕", badgeCls: "badge-swap", log: "swap" });
      }
    }
    steps.push({ arr: [...a], hi: [], pivot: [], sorted: Array.from({ length: i + 1 }, (_, x) => n - 1 - x), type: "sorted",
      desc: `Pass ${i + 1} complete — <b>${a[n - 1 - i]}</b> is in its final position`,
      detail: `Largest unsorted element bubbled to index ${n - 1 - i}`,
      code: `# a[${n - 1 - i}] = ${a[n - 1 - i]} is sorted ✓`,
      badge: "SORTED ✓", badgeCls: "badge-sorted", log: "sorted" });
  }
  steps.push({ arr: [...a], hi: [], pivot: [], sorted: Array.from({ length: n }, (_, i) => i), type: "done",
    desc: "<b>Array fully sorted!</b> Bubble Sort complete.",
    detail: `Final: [${a.join(", ")}]`, code: `# [${a.join(", ")}] ✓`, badge: "DONE ✓", badgeCls: "badge-sorted", log: "sorted" });
  return steps;
}

function genSelection(arr: number[]): VizStep[] {
  const a = [...arr], steps: VizStep[] = [], n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      steps.push({ arr: [...a], hi: [j, minIdx], pivot: [minIdx], sorted: Array.from({ length: i }, (_, x) => x), type: "compare",
        desc: `Finding min: <b>a[${j}]=${a[j]}</b> vs current min <b>a[${minIdx}]=${a[minIdx]}</b>`,
        detail: a[j] < a[minIdx] ? `${a[j]} < ${a[minIdx]} → new minimum at index ${j}` : `${a[j]} ≥ ${a[minIdx]} → minimum unchanged`,
        code: `if a[${j}] < a[min_idx]:\n    min_idx = ${j}`,
        badge: "COMPARE", badgeCls: "badge-compare", log: "compare" });
      if (a[j] < a[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [a[i], a[minIdx]] = [a[minIdx], a[i]];
      steps.push({ arr: [...a], hi: [i, minIdx], pivot: [], sorted: Array.from({ length: i }, (_, x) => x), type: "swap",
        desc: `Swapping minimum <b>${a[i]}</b> to position ${i}`,
        detail: `Min element placed at index ${i} (its final position)`,
        code: `a[${i}], a[${minIdx}] = a[${minIdx}], a[${i}]`,
        badge: "SWAP ↕", badgeCls: "badge-swap", log: "swap" });
    }
    steps.push({ arr: [...a], hi: [], pivot: [], sorted: Array.from({ length: i + 1 }, (_, x) => x), type: "sorted",
      desc: `Position ${i} finalized with value <b>${a[i]}</b>`,
      detail: `Sorted section: [${a.slice(0, i + 1).join(", ")}]`,
      code: `# a[0..${i}] sorted ✓`,
      badge: "SORTED ✓", badgeCls: "badge-sorted", log: "sorted" });
  }
  steps.push({ arr: [...a], hi: [], pivot: [], sorted: Array.from({ length: n }, (_, i) => i), type: "done",
    desc: "<b>Array fully sorted!</b> Selection Sort complete.",
    detail: `Final: [${a.join(", ")}]`, code: `# [${a.join(", ")}] ✓`, badge: "DONE ✓", badgeCls: "badge-sorted", log: "sorted" });
  return steps;
}

function genInsertion(arr: number[]): VizStep[] {
  const a = [...arr], steps: VizStep[] = [], n = a.length;
  for (let i = 1; i < n; i++) {
    const key = a[i]; let j = i - 1;
    steps.push({ arr: [...a], hi: [i], pivot: [], sorted: Array.from({ length: i }, (_, x) => x), type: "info",
      desc: `Picking key = <b>${key}</b> at index ${i} to insert`,
      detail: `Sorted portion: [${a.slice(0, i).join(", ")}]`,
      code: `key = a[${i}]  # key = ${key}\nj = ${i - 1}`,
      badge: "INSERT", badgeCls: "badge-divide", log: "info" });
    while (j >= 0 && a[j] > key) {
      a[j + 1] = a[j];
      steps.push({ arr: [...a], hi: [j, j + 1], pivot: [], sorted: Array.from({ length: i }, (_, x) => x), type: "compare",
        desc: `<b>${a[j]}</b> > <b>${key}</b> → shifting ${a[j]} right`,
        detail: `Shifting ${a[j]} from index ${j} to ${j + 1}`,
        code: `a[${j + 1}] = a[${j}]  # shift right`,
        badge: "SHIFT", badgeCls: "badge-compare", log: "compare" });
      j--;
    }
    a[j + 1] = key;
    steps.push({ arr: [...a], hi: [j + 1], pivot: [], sorted: Array.from({ length: i + 1 }, (_, x) => x), type: "sorted",
      desc: `Inserted <b>${key}</b> at index ${j + 1}`,
      detail: `Sorted: [${a.slice(0, i + 1).join(", ")}]`,
      code: `a[${j + 1}] = ${key}  # inserted ✓`,
      badge: "INSERTED ✓", badgeCls: "badge-sorted", log: "sorted" });
  }
  steps.push({ arr: [...a], hi: [], pivot: [], sorted: Array.from({ length: n }, (_, i) => i), type: "done",
    desc: "<b>Array fully sorted!</b> Insertion Sort complete.",
    detail: `Final: [${a.join(", ")}]`, code: `# [${a.join(", ")}] ✓`, badge: "DONE ✓", badgeCls: "badge-sorted", log: "sorted" });
  return steps;
}

function genMerge(arr: number[]): VizStep[] {
  const steps: VizStep[] = [];
  function ms(a: number[], l: number, r: number) {
    if (l >= r) return;
    const mid = Math.floor((l + r) / 2);
    steps.push({ arr: [...a], hi: [], pivot: [], sorted: [], subarray: [l, r], type: "divide",
      desc: `Dividing [${l}..${r}] at midpoint ${mid}`,
      detail: `Left: [${l}..${mid}]  Right: [${mid + 1}..${r}]`,
      code: `mid = (${l}+${r}) // 2  # mid = ${mid}\nmerge_sort(a, ${l}, ${mid})\nmerge_sort(a, ${mid + 1}, ${r})`,
      badge: "DIVIDE", badgeCls: "badge-divide", log: "info" });
    ms(a, l, mid); ms(a, mid + 1, r);
    const left = a.slice(l, mid + 1), right = a.slice(mid + 1, r + 1);
    let i = 0, j = 0, k = l;
    while (i < left.length && j < right.length) {
      steps.push({ arr: [...a], hi: [l + i, mid + 1 + j], pivot: [], sorted: [], subarray: [l, r], type: "compare",
        desc: `Merging [${l}..${r}]: <b>${left[i]}</b> vs <b>${right[j]}</b>`,
        detail: left[i] <= right[j] ? `${left[i]} ≤ ${right[j]} → take from left` : `${left[i]} > ${right[j]} → take from right`,
        code: `if left[${i}] <= right[${j}]:\n    result.append(${left[i]})\nelse:\n    result.append(${right[j]})`,
        badge: "MERGE", badgeCls: "badge-merge", log: "merge" });
      if (left[i] <= right[j]) a[k++] = left[i++]; else a[k++] = right[j++];
    }
    while (i < left.length) a[k++] = left[i++];
    while (j < right.length) a[k++] = right[j++];
    steps.push({ arr: [...a], hi: [], pivot: [], sorted: [], subarray: [l, r], type: "merged",
      desc: `[${l}..${r}] merged: <b>[${a.slice(l, r + 1).join(", ")}]</b>`,
      detail: `Positions ${l}–${r} are now sorted`,
      code: `# [${a.slice(l, r + 1).join(", ")}] merged ✓`,
      badge: "MERGED ✓", badgeCls: "badge-merge", log: "merge" });
  }
  const a = [...arr]; ms(a, 0, a.length - 1);
  steps.push({ arr: [...a], hi: [], pivot: [], sorted: Array.from({ length: a.length }, (_, i) => i), type: "done",
    desc: "<b>Array fully sorted!</b> Merge Sort complete.",
    detail: `Final: [${a.join(", ")}]`, code: `# [${a.join(", ")}] ✓`, badge: "DONE ✓", badgeCls: "badge-sorted", log: "sorted" });
  return steps;
}

function genQuick(arr: number[]): VizStep[] {
  const steps: VizStep[] = [];
  function qs(a: number[], low: number, high: number) {
    if (low >= high) return;
    const pivotVal = a[high];
    steps.push({ arr: [...a], hi: [], pivot: [high], sorted: [], subarray: [low, high], type: "pivot",
      desc: `Pivot = <b>${pivotVal}</b> at index ${high}`,
      detail: `Partitioning [${low}..${high}] around ${pivotVal}`,
      code: `pivot = a[${high}]  # ${pivotVal}\ni = ${low} - 1`,
      badge: "PIVOT", badgeCls: "badge-pivot", log: "info" });
    let i = low - 1;
    for (let j = low; j < high; j++) {
      steps.push({ arr: [...a], hi: [j], pivot: [high], sorted: [], subarray: [low, high], type: "compare",
        desc: `Comparing <b>a[${j}]=${a[j]}</b> with pivot <b>${pivotVal}</b>`,
        detail: a[j] <= pivotVal ? `${a[j]} ≤ ${pivotVal} → move to left partition` : `${a[j]} > ${pivotVal} → stays in right`,
        code: `if a[${j}] <= pivot:\n    i++\n    swap(a[i], a[${j}])`,
        badge: "COMPARE", badgeCls: "badge-compare", log: "compare" });
      if (a[j] <= pivotVal) {
        i++;
        if (i !== j) {
          [a[i], a[j]] = [a[j], a[i]];
          steps.push({ arr: [...a], hi: [i, j], pivot: [high], sorted: [], subarray: [low, high], type: "swap",
            desc: `Swap a[${i}]=${a[i]} ↔ a[${j}]=${a[j]}`,
            detail: `${a[i]} moved to left partition`,
            code: `a[${i}], a[${j}] = a[${j}], a[${i}]`,
            badge: "SWAP ↕", badgeCls: "badge-swap", log: "swap" });
        }
      }
    }
    [a[i + 1], a[high]] = [a[high], a[i + 1]];
    const pi = i + 1;
    steps.push({ arr: [...a], hi: [pi], pivot: [], sorted: [pi], subarray: [low, high], type: "sorted",
      desc: `Pivot <b>${a[pi]}</b> placed at final position ${pi}`,
      detail: `All left ≤ ${a[pi]}, all right > ${a[pi]}`,
      code: `# pivot ${a[pi]} at index ${pi} ✓`,
      badge: "PIVOT PLACED ✓", badgeCls: "badge-sorted", log: "sorted" });
    qs(a, low, pi - 1); qs(a, pi + 1, high);
  }
  const a = [...arr]; qs(a, 0, a.length - 1);
  steps.push({ arr: [...a], hi: [], pivot: [], sorted: Array.from({ length: a.length }, (_, i) => i), type: "done",
    desc: "<b>Array fully sorted!</b> Quick Sort complete.",
    detail: `Final: [${a.join(", ")}]`, code: `# [${a.join(", ")}] ✓`, badge: "DONE ✓", badgeCls: "badge-sorted", log: "sorted" });
  return steps;
}

const ALGOS: Record<string, AlgoDefinition> = {
  bubble:    { name: "Bubble Sort",    time: "O(n²)",          space: "O(1)",      generate: genBubble },
  selection: { name: "Selection Sort", time: "O(n²)",          space: "O(1)",      generate: genSelection },
  insertion: { name: "Insertion Sort", time: "O(n²)",          space: "O(1)",      generate: genInsertion },
  merge:     { name: "Merge Sort",     time: "O(n log n)",     space: "O(n)",      generate: genMerge },
  quick:     { name: "Quick Sort",     time: "O(n log n) avg", space: "O(log n)",  generate: genQuick },
};

function randArray(n = 9): number[] {
  const vals = new Set<number>();
  while (vals.size < n) vals.add(Math.floor(Math.random() * 72) + 8);
  return [...vals];
}

const MAX_H = 175;

// ── Main Component ────────────────────────────────────
export default function AlgorithmVisualizer() {
  const [algoKey, setAlgoKey]       = useState("bubble");
  const [steps, setSteps]           = useState<VizStep[]>([]);
  const [stepIdx, setStepIdx]       = useState(0);
  const [playing, setPlaying]       = useState(false);
  const [speed, setSpeed]           = useState(800);
  const [logEntries, setLogEntries] = useState<{ text: string; cls: string }[]>([]);
  const timerRef  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const logRef    = useRef<HTMLDivElement>(null);

  const loadAlgo = useCallback((key: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setPlaying(false);
    const arr = randArray();
    const s   = ALGOS[key].generate(arr);
    setSteps(s);
    setStepIdx(0);
    setLogEntries([]);
  }, []);

  useEffect(() => { loadAlgo("bubble"); }, [loadAlgo]);

  useEffect(() => {
    if (!playing) return;
    if (stepIdx >= steps.length - 1) { setPlaying(false); return; }
    timerRef.current = setTimeout(() => {
      setStepIdx(i => {
        const next = i + 1;
        appendLog(steps[next]);
        return next;
      });
    }, speed);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [playing, stepIdx, steps, speed]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logEntries]);

  function appendLog(step: VizStep) {
    setLogEntries(prev => [...prev.slice(-49), {
      text: step.desc.replace(/<[^>]+>/g, ""),
      cls: step.log,
    }]);
  }

  function handlePlay() {
    if (playing) { setPlaying(false); return; }
    if (stepIdx >= steps.length - 1) { setStepIdx(0); setLogEntries([]); }
    setPlaying(true);
  }

  function go(idx: number) {
    setPlaying(false);
    if (timerRef.current) clearTimeout(timerRef.current);
    const clamped = Math.max(0, Math.min(steps.length - 1, idx));
    setStepIdx(clamped);
    appendLog(steps[clamped]);
  }

  function handleAlgoChange(key: string) {
    setAlgoKey(key);
    loadAlgo(key);
  }

  const step = steps[stepIdx];
  const algo = ALGOS[algoKey];
  const maxVal = step ? Math.max(...step.arr) : 1;

  return (
    <div className="viz-root">
      <style>{STYLES}</style>

      {/* Header */}
      <div className="viz-header">
        <div style={{ flex: 1 }}>
          <h2>Algorithm Visualizer</h2>
          <p>Step-by-step with annotations</p>
        </div>
        <select
          className="algo-select"
          value={algoKey}
          onChange={e => handleAlgoChange(e.target.value)}
        >
          {Object.entries(ALGOS).map(([k, v]) => (
            <option key={k} value={k}>{v.name}</option>
          ))}
        </select>
        <button
          className="ctrl-btn"
          style={{ marginLeft: 8 }}
          onClick={() => loadAlgo(algoKey)}
        >
          🔀 New Array
        </button>
      </div>

      {/* Body */}
      <div className="viz-body">
        <div className="viz-main">
          {/* Array Stage */}
          <div className="array-stage">
            <div className="stage-label">ARRAY VISUALIZATION</div>
            <div className="array-container">
              {step?.arr.map((v, i) => {
                let cls = "bar-default";
                if (step.sorted?.includes(i))    cls = "bar-sorted";
                if (step.hi?.includes(i))        cls = step.type === "swap" ? "bar-swapping" : "bar-comparing";
                if (step.pivot?.includes(i))     cls = "bar-pivot";
                const h = Math.max(26, Math.round((v / maxVal) * MAX_H));
                const isI   = step.hi?.length >= 2 && i === step.hi[0];
                const isJ   = step.hi?.length >= 2 && i === step.hi[1];
                const isMid = step.subarray && i === Math.floor((step.subarray[0] + step.subarray[1]) / 2);
                return (
                  <div key={i} className="array-bar">
                    <div className={`bar-rect ${cls}`} style={{ height: h }}>
                      <span className="bar-value">{v}</span>
                      {isI   && <div className="ptr ptr-i">i</div>}
                      {isJ   && <div className="ptr ptr-j">j</div>}
                      {isMid && !isI && !isJ && <div className="ptr ptr-mid">mid</div>}
                    </div>
                    <span className="bar-index">{i}</span>
                  </div>
                );
              })}
            </div>
            <div className="legend">
              {[
                { cls: "bar-default",   label: "Unsorted" },
                { cls: "bar-comparing", label: "Comparing" },
                { cls: "bar-swapping",  label: "Swapping" },
                { cls: "bar-pivot",     label: "Pivot" },
                { cls: "bar-sorted",    label: "Sorted ✓" },
              ].map(({ cls, label }) => (
                <div key={label} className="legend-item">
                  <div className={`legend-dot ${cls}`} />
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* Step Panel */}
          <div className="step-panel">
            <div>
              <div className="stage-label">CURRENT STEP</div>
              <span className={`step-badge ${step?.badgeCls ?? "badge-info"}`}>
                {step?.badge ?? "READY"}
              </span>
            </div>

            <div
              className="step-desc"
              dangerouslySetInnerHTML={{ __html: step?.desc ?? "Press Play or Step → to begin." }}
            />
            <div className="step-detail">{step?.detail}</div>

            {step?.code && (
              <pre className="step-code">{step.code}</pre>
            )}

            <div>
              <div className="stage-label" style={{ marginBottom: 8 }}>COMPLEXITY</div>
              <div className="complexity-row">
                <div className="complexity-chip">
                  <div className="cc-label">TIME</div>
                  <div className="cc-val">{algo.time}</div>
                </div>
                <div className="complexity-chip">
                  <div className="cc-label">SPACE</div>
                  <div className="cc-val">{algo.space}</div>
                </div>
              </div>
            </div>

            <div>
              <div className="stage-label" style={{ marginBottom: 8 }}>STEP LOG</div>
              <div className="step-log" ref={logRef}>
                {logEntries.map((e, i) => (
                  <div key={i} className={`log-entry log-${e.cls}`}>{e.text}</div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="viz-controls">
          <button className="ctrl-btn" onClick={() => go(0)} disabled={stepIdx === 0}>⏮ First</button>
          <button className="ctrl-btn" onClick={() => go(stepIdx - 1)} disabled={stepIdx === 0}>← Prev</button>
          <button
            className={playing ? "ctrl-btn-pause" : "ctrl-btn-primary"}
            onClick={handlePlay}
          >
            {playing ? "⏸ Pause" : "▶ Play"}
          </button>
          <button className="ctrl-btn" onClick={() => go(stepIdx + 1)} disabled={stepIdx >= steps.length - 1}>Next →</button>
          <button className="ctrl-btn" onClick={() => go(steps.length - 1)} disabled={stepIdx >= steps.length - 1}>Last ⏭</button>

          <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: 12 }}>
            <span style={{ fontSize: 12, color: "var(--muted)" }}>🐢</span>
            <input
              type="range" className="speed-slider"
              min={100} max={1500} value={1600 - speed}
              onChange={e => setSpeed(1600 - Number(e.target.value))}
            />
            <span style={{ fontSize: 12, color: "var(--muted)" }}>🐇</span>
          </div>

          <span className="step-counter">
            Step {stepIdx + 1} / {steps.length}
          </span>
        </div>
      </div>
    </div>
  );
}
