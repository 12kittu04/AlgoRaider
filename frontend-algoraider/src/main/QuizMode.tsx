import { useState, useEffect, useRef } from "react";

// ── Types ─────────────────────────────────────────────
type QuizMode = "flash" | "mcq" | "fitb";

interface Flashcard {
  q: string;
  a: string;
  detail: string;
  code?: string;
}

interface MCQQuestion {
  q: string;
  opts: string[];
  ans: number;
  explain: string;
}

interface FITBQuestion {
  template: string;
  answer: string;
  hints: string[];
  explain: string;
}

// ── Styles ────────────────────────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600;700&family=Syne:wght@700;800&display=swap');
  :root {
    --bg: #0A0E1A; --sidebar: #0D1120; --card: #111827; --card2: #151E30;
    --border: #1E2D45; --accent: #00D4FF; --accent2: #0EA5E9;
    --green: #10F5A0; --purple: #A78BFA; --orange: #FB923C;
    --red: #F87171; --yellow: #FCD34D; --text: #E2E8F0; --muted: #64748B;
    --input: #0F172A; --font: 'DM Sans', sans-serif; --mono: 'JetBrains Mono', monospace;
    --display: 'Syne', sans-serif;
  }
  .qz-root * { box-sizing: border-box; margin: 0; padding: 0; font-family: var(--font); }
  .qz-root { background: var(--bg); color: var(--text); height: 100vh; display: flex; flex-direction: column; overflow: hidden; }
  .qz-root ::-webkit-scrollbar { width: 4px; }
  .qz-root ::-webkit-scrollbar-track { background: transparent; }
  .qz-root ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }

  /* Header */
  .qz-header { display:flex; align-items:center; gap:16px; padding:14px 24px; background:var(--sidebar); border-bottom:1px solid var(--border); flex-shrink:0; }
  .qz-header h2 { font-size:16px; font-weight:700; }
  .qz-header p { font-size:12px; color:var(--muted); }
  .mode-tabs { display:flex; gap:3px; background:var(--input); padding:4px; border-radius:10px; }
  .mode-tab { padding:7px 16px; border-radius:7px; border:none; background:none; color:var(--muted); font-size:13px; font-weight:600; cursor:pointer; transition:all .2s; font-family:var(--font); }
  .mode-tab:hover:not(.tab-active) { color:var(--text); }
  .tab-active { background:var(--card2); color:var(--text); }

  /* Body */
  .qz-body { flex:1; overflow-y:auto; padding:28px 20px; display:flex; flex-direction:column; align-items:center; gap:0; }

  /* Progress */
  .progress-wrap { width:100%; max-width:700px; margin-bottom:20px; }
  .progress-labels { display:flex; justify-content:space-between; font-size:12px; color:var(--muted); margin-bottom:7px; }
  .progress-track { height:4px; background:var(--border); border-radius:4px; overflow:hidden; }
  .progress-fill { height:100%; background:linear-gradient(90deg,var(--accent2),var(--accent)); border-radius:4px; transition:width .4s ease; }

  /* Buttons */
  .btn-primary { background:linear-gradient(135deg,var(--accent2),var(--accent)); border:none; color:#fff; font-weight:700; border-radius:12px; padding:12px 22px; font-size:14px; cursor:pointer; font-family:var(--font); transition:filter .2s; }
  .btn-primary:hover { filter:brightness(1.1); }
  .btn-primary:disabled { background:var(--border); color:var(--muted); cursor:default; filter:none; }
  .btn-outline { background:none; border:1.5px solid var(--border); color:var(--text); font-weight:600; border-radius:12px; padding:11px 22px; font-size:14px; cursor:pointer; font-family:var(--font); transition:all .2s; }
  .btn-outline:hover { border-color:var(--accent2); color:var(--accent); }

  /* ── FLASHCARD ── */
  .flash-wrap { width:100%; max-width:700px; }
  .flip-hint { font-size:12px; color:var(--muted); text-align:center; margin-bottom:14px; }
  .card-scene { perspective:1000px; height:300px; cursor:pointer; margin-bottom:20px; user-select:none; }
  .card-inner { position:relative; width:100%; height:100%; transform-style:preserve-3d; transition:transform .55s cubic-bezier(.4,0,.2,1); }
  .card-flipped .card-inner { transform:rotateY(180deg); }
  .card-face { position:absolute; inset:0; backface-visibility:hidden; border-radius:18px; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:32px; border:1px solid var(--border); }
  .card-front { background:linear-gradient(135deg,#0D1829,#111827); }
  .card-back  { background:linear-gradient(135deg,#0A2240,#0D1829); transform:rotateY(180deg); }
  .card-badge { font-size:10px; font-weight:700; letter-spacing:.08em; padding:4px 12px; border-radius:20px; margin-bottom:16px; }
  .front-badge { background:rgba(14,165,233,.15); color:var(--accent2); }
  .back-badge  { background:rgba(16,245,160,.15); color:var(--green); }
  .card-text { font-size:20px; font-weight:600; text-align:center; line-height:1.5; color:var(--text); }
  .card-detail { font-size:13px; color:var(--muted); margin-top:10px; text-align:center; line-height:1.55; }
  .card-code { font-family:var(--mono); font-size:12px; background:#050A14; border:1px solid var(--border); border-radius:10px; padding:12px 16px; color:#CBD5E1; line-height:1.65; margin-top:12px; text-align:left; width:100%; white-space:pre-wrap; }
  .card-actions { display:flex; gap:12px; justify-content:center; margin-bottom:14px; }
  .card-btn { flex:1; max-width:160px; padding:11px; border-radius:12px; border:none; font-size:14px; font-weight:700; cursor:pointer; font-family:var(--font); transition:all .2s; }
  .btn-still { background:rgba(248,113,113,.1); color:var(--red); border:1.5px solid rgba(248,113,113,.2); }
  .btn-still:hover { background:rgba(248,113,113,.2); }
  .btn-gotit { background:rgba(16,245,160,.1); color:var(--green); border:1.5px solid rgba(16,245,160,.2); }
  .btn-gotit:hover { background:rgba(16,245,160,.2); }
  .card-nav { display:flex; align-items:center; justify-content:center; gap:14px; }
  .nav-arrow { background:var(--card2); border:1px solid var(--border); color:var(--text); width:38px; height:38px; border-radius:10px; font-size:16px; cursor:pointer; transition:all .2s; font-family:var(--font); }
  .nav-arrow:hover:not(:disabled) { border-color:var(--accent2); color:var(--accent); }
  .nav-arrow:disabled { opacity:.3; cursor:default; }
  .nav-count { font-size:13px; color:var(--muted); min-width:56px; text-align:center; }

  /* ── MCQ ── */
  .mcq-wrap { width:100%; max-width:680px; }
  .mcq-card { background:var(--card); border:1px solid var(--border); border-radius:16px; padding:26px; margin-bottom:16px; }
  .mcq-qlabel { font-size:10px; color:var(--accent2); font-weight:700; letter-spacing:.08em; margin-bottom:10px; }
  .mcq-qtext { font-size:17px; font-weight:600; line-height:1.5; color:var(--text); }
  .mcq-options { display:flex; flex-direction:column; gap:9px; margin-bottom:16px; }
  .mcq-opt { padding:12px 15px; border-radius:12px; border:1.5px solid var(--border); background:var(--input); color:var(--text); font-size:14px; text-align:left; cursor:pointer; font-family:var(--font); display:flex; align-items:center; gap:11px; transition:all .18s; }
  .mcq-opt:hover:not(:disabled) { border-color:var(--accent2); background:#0A1829; }
  .mcq-opt:disabled { cursor:default; }
  .opt-selected { background:#0F2744 !important; border-color:var(--accent) !important; }
  .opt-correct { background:rgba(16,245,160,.08) !important; border-color:var(--green) !important; color:var(--green) !important; }
  .opt-wrong   { background:rgba(248,113,113,.08) !important; border-color:var(--red) !important; color:var(--red) !important; }
  .opt-letter { width:26px; height:26px; border-radius:7px; border:1.5px solid currentColor; display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:700; flex-shrink:0; }
  .mcq-explain { padding:13px 15px; background:rgba(14,165,233,.06); border:1px solid rgba(14,165,233,.15); border-radius:10px; font-size:13px; color:#94A3B8; line-height:1.6; margin-bottom:14px; }
  .mcq-footer { display:flex; justify-content:space-between; align-items:center; }
  .score-chip { padding:5px 14px; border-radius:20px; background:rgba(16,245,160,.1); border:1px solid rgba(16,245,160,.2); color:var(--green); font-size:13px; font-weight:700; }

  /* ── FILL IN THE BLANK ── */
  .fitb-wrap { width:100%; max-width:680px; }
  .fitb-card { background:var(--card); border:1px solid var(--border); border-radius:16px; padding:30px; margin-bottom:16px; }
  .fitb-label { font-size:10px; color:var(--orange); font-weight:700; letter-spacing:.08em; margin-bottom:14px; }
  .fitb-sentence { font-size:18px; color:var(--text); line-height:1.9; margin-bottom:22px; }
  .blank { display:inline-block; min-width:110px; border-bottom:2px solid var(--accent2); margin:0 5px; padding:1px 8px; color:var(--accent); font-weight:700; font-family:var(--mono); text-align:center; }
  .blank-correct { border-color:var(--green) !important; color:var(--green) !important; }
  .blank-wrong   { border-color:var(--red)   !important; color:var(--red)   !important; text-decoration:line-through; }
  .fitb-input-row { display:flex; gap:10px; margin-bottom:12px; }
  .fitb-input { flex:1; background:var(--input); border:1.5px solid var(--border); color:var(--text); border-radius:12px; padding:12px 15px; font-size:15px; font-family:var(--mono); transition:all .2s; }
  .fitb-input:focus { outline:none; border-color:var(--accent2); }
  .fitb-input::placeholder { color:var(--muted); font-family:var(--font); }
  .fitb-input-ok   { border-color:var(--green) !important; background:rgba(16,245,160,.04) !important; }
  .fitb-input-fail { border-color:var(--red)   !important; background:rgba(248,113,113,.04) !important; }
  .hint-row { display:flex; gap:7px; flex-wrap:wrap; margin-bottom:18px; }
  .hint-chip { padding:5px 12px; border-radius:8px; background:var(--card2); border:1px solid var(--border); color:var(--muted); font-size:12px; font-family:var(--mono); cursor:pointer; transition:all .18s; }
  .hint-chip:hover { border-color:var(--accent2); color:var(--accent); }
  .fitb-result { padding:11px 14px; border-radius:10px; font-size:13px; line-height:1.6; margin-bottom:14px; }
  .fitb-ok   { background:rgba(16,245,160,.06); border:1px solid rgba(16,245,160,.15); color:var(--green); }
  .fitb-fail { background:rgba(248,113,113,.06); border:1px solid rgba(248,113,113,.15); color:var(--red); }
  .fitb-footer { display:flex; justify-content:space-between; align-items:center; }

  /* Complete screen */
  .complete-wrap { text-align:center; padding:44px 20px; max-width:400px; }
  .complete-emoji { font-size:60px; margin-bottom:14px; }
  .complete-title { font-family:var(--display); font-size:24px; font-weight:800; margin-bottom:8px; }
  .complete-score { font-size:38px; font-weight:800; color:var(--accent); margin:10px 0; }
  .complete-sub { color:var(--muted); font-size:14px; margin-bottom:26px; }
  .complete-btns { display:flex; gap:10px; justify-content:center; }

  @keyframes bounce { 0%,100%{transform:translateY(0);}50%{transform:translateY(-6px);} }
  .bounce { animation:bounce 1s ease infinite; }
`;

// ── Data ──────────────────────────────────────────────
const FLASHCARDS: Flashcard[] = [
  { q: "What is the time complexity of Merge Sort?", a: "O(n log n)", detail: "Holds for best, average, and worst cases. log n levels × O(n) merge per level.", code: "# T(n) = 2T(n/2) + O(n)\n# → O(n log n) by Master Theorem" },
  { q: "What is the space complexity of Merge Sort?", a: "O(n)", detail: "Requires auxiliary space proportional to input size for temp arrays during merging.", code: "# O(n) auxiliary space for temp arrays" },
  { q: "What algorithmic paradigm does Merge Sort use?", a: "Divide and Conquer", detail: "Split recursively until base case (size 1), then merge back in sorted order.", code: "merge_sort(arr):\n  if len(arr) <= 1: return arr\n  mid = len(arr) // 2\n  L = merge_sort(arr[:mid])\n  R = merge_sort(arr[mid:])\n  return merge(L, R)" },
  { q: "Is Merge Sort a stable sorting algorithm?", a: "Yes — it is stable", detail: "Equal elements keep their original relative order because we prefer left when equal.", code: "if left[i] <= right[j]:  # ← key: <=\n    result.append(left[i])" },
  { q: "What is the base case of Merge Sort's recursion?", a: "Array of size 0 or 1", detail: "A single element is trivially sorted — this terminates the recursion.", code: "if len(arr) <= 1:\n    return arr  # base case" },
  { q: "How does the merge step work?", a: "Two-pointer merge into temp array", detail: "Pointers i and j advance through each sorted half, picking the smaller element.", code: "i = j = 0\nwhile i<len(L) and j<len(R):\n    if L[i] <= R[j]: result.append(L[i]); i+=1\n    else: result.append(R[j]); j+=1" },
  { q: "When is Merge Sort preferred over Quick Sort?", a: "When stability or worst-case guarantee matters", detail: "Merge Sort is always O(n log n). Quick Sort can degrade to O(n²) without randomization.", code: "# Use Merge Sort when:\n# 1. Stable sort needed\n# 2. Linked list sorting\n# 3. External sorting (large files)" },
  { q: "What is the total work at each level of the recursion tree?", a: "O(n) at every level", detail: "There are log n levels. At each level, all merge operations across all subproblems sum to O(n).", code: "Level 0: 1 merge of n     → O(n)\nLevel 1: 2 merges of n/2  → O(n)\nLevel 2: 4 merges of n/4  → O(n)\n...log n levels total" },
];

const MCQ_QUESTIONS: MCQQuestion[] = [
  { q: "Which sorting algorithm uses divide-and-conquer with guaranteed O(n log n) performance?", opts: ["Bubble Sort", "Quick Sort", "Merge Sort", "Heap Sort"], ans: 2, explain: "Merge Sort always achieves O(n log n) in best, average, and worst cases because it always divides the array in half and merges." },
  { q: "For an array of size n, how many levels deep does Merge Sort's recursion go?", opts: ["O(n)", "O(log n)", "O(n log n)", "O(√n)"], ans: 1, explain: "Dividing by 2 repeatedly until size 1 takes log₂(n) levels. For n=8: 8→4→2→1 = 3 = log₂(8) levels." },
  { q: "What is the main disadvantage of Merge Sort compared to Quick Sort?", opts: ["Slower on average", "Not stable", "Requires O(n) extra memory", "Doesn't work on linked lists"], ans: 2, explain: "Merge Sort needs O(n) auxiliary space for temp arrays. Quick Sort can sort in-place with just O(log n) stack space." },
  { q: "When merging two sorted subarrays and both current elements are equal, what should you do?", opts: ["Take from the right", "Take from the left (for stability)", "Skip both", "Take the larger one"], ans: 1, explain: "To maintain stability, always take from the left subarray when elements are equal. This preserves the original relative order." },
  { q: "What recurrence relation describes Merge Sort's time complexity?", opts: ["T(n) = T(n-1) + O(n)", "T(n) = 2T(n/2) + O(n)", "T(n) = T(n/2) + O(n)", "T(n) = 2T(n-1) + O(1)"], ans: 1, explain: "Two subproblems of half the size [2T(n/2)] plus O(n) to merge. By Master Theorem, this resolves to O(n log n)." },
];

const FITB_QUESTIONS: FITBQuestion[] = [
  { template: "Merge Sort has a time complexity of ___ in all cases, making it predictable.", answer: "O(n log n)", hints: ["O(n log n)", "O(n²)", "O(log n)", "O(n)"], explain: "O(n log n) always — even in the worst case." },
  { template: "The ___ step combines two sorted subarrays into one sorted array.", answer: "merge", hints: ["merge", "divide", "sort", "split"], explain: "The 'merge' step is where the actual sorting work happens." },
  { template: "Merge Sort is a ___ algorithm that solves the problem by breaking it into smaller subproblems.", answer: "divide and conquer", hints: ["divide and conquer", "greedy", "dynamic programming", "backtracking"], explain: "Divide and conquer: split, solve recursively, combine results." },
  { template: "The base case of Merge Sort stops when the array has ___ or fewer elements.", answer: "1", hints: ["1", "0", "2", "n/2"], explain: "An array of size 0 or 1 is already sorted — recursion stops here." },
  { template: "Merge Sort requires ___ auxiliary space to hold temporary arrays during merging.", answer: "O(n)", hints: ["O(n)", "O(1)", "O(log n)", "O(n²)"], explain: "We need extra space proportional to the array size for the temp merge arrays." },
];

// ── Sub-components ────────────────────────────────────

function FlashcardMode() {
  const [idx, setIdx]       = useState(0);
  const [flipped, setFlip]  = useState(false);
  const [done, setDone]     = useState(false);

  const card = FLASHCARDS[idx];
  const pct  = Math.round((idx / FLASHCARDS.length) * 100);

  function flipCard() { setFlip(f => !f); }

  function handleAnswer(correct: boolean) {
    if (idx < FLASHCARDS.length - 1) {
      setIdx(i => i + 1);
      setFlip(false);
    } else {
      setDone(true);
    }
  }

  function handleNav(dir: number) {
    setIdx(i => Math.max(0, Math.min(FLASHCARDS.length - 1, i + dir)));
    setFlip(false);
  }

  if (done) return (
    <div className="complete-wrap">
      <div className="complete-emoji bounce">🎉</div>
      <h2 className="complete-title">Set Complete!</h2>
      <p className="complete-sub">You reviewed all {FLASHCARDS.length} Merge Sort flashcards.</p>
      <div className="complete-btns">
        <button className="btn-outline" onClick={() => { setIdx(0); setFlip(false); setDone(false); }}>🔄 Restart</button>
      </div>
    </div>
  );

  return (
    <div className="flash-wrap">
      <div className="progress-wrap">
        <div className="progress-labels"><span>{idx} / {FLASHCARDS.length} reviewed</span><span>{pct}%</span></div>
        <div className="progress-track"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
      </div>

      <p className="flip-hint">👆 Click the card to reveal the answer</p>

      <div className={`card-scene ${flipped ? "card-flipped" : ""}`} onClick={flipCard}>
        <div className="card-inner">
          <div className="card-face card-front">
            <div className="card-badge front-badge">QUESTION {idx + 1} of {FLASHCARDS.length}</div>
            <div className="card-text">{card.q}</div>
            <div className="card-detail">Click to reveal answer</div>
          </div>
          <div className="card-face card-back">
            <div className="card-badge back-badge">✓ ANSWER</div>
            <div className="card-text">{card.a}</div>
            <div className="card-detail">{card.detail}</div>
            {card.code && <pre className="card-code">{card.code}</pre>}
          </div>
        </div>
      </div>

      {flipped && (
        <div className="card-actions">
          <button className="card-btn btn-still" onClick={() => handleAnswer(false)}>✗ Still Learning</button>
          <button className="card-btn btn-gotit" onClick={() => handleAnswer(true)}>✓ Got It!</button>
        </div>
      )}

      <div className="card-nav">
        <button className="nav-arrow" onClick={() => handleNav(-1)} disabled={idx === 0}>‹</button>
        <span className="nav-count">{idx + 1} / {FLASHCARDS.length}</span>
        <button className="nav-arrow" onClick={() => handleNav(1)} disabled={idx === FLASHCARDS.length - 1}>›</button>
      </div>
    </div>
  );
}

function MCQMode() {
  const [idx, setIdx]           = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmit]  = useState(false);
  const [score, setScore]       = useState(0);
  const [done, setDone]         = useState(false);

  const q = MCQ_QUESTIONS[idx];

  function handleSubmit() {
    if (selected === null) return;
    setSubmit(true);
    if (selected === q.ans) setScore(s => s + 1);
  }

  function handleNext() {
    if (idx < MCQ_QUESTIONS.length - 1) {
      setIdx(i => i + 1);
      setSelected(null);
      setSubmit(false);
    } else {
      setDone(true);
    }
  }

  if (done) {
    const pct   = Math.round((score / MCQ_QUESTIONS.length) * 100);
    const emoji = pct === 100 ? "🏆" : pct >= 80 ? "🎯" : "📚";
    return (
      <div className="complete-wrap">
        <div className="complete-emoji">{emoji}</div>
        <h2 className="complete-title">{pct === 100 ? "Perfect Score!" : pct >= 80 ? "Great Job!" : "Keep Practicing"}</h2>
        <div className="complete-score">{score} / {MCQ_QUESTIONS.length}</div>
        <p className="complete-sub">{pct}% correct on Merge Sort MCQ</p>
        <div className="complete-btns">
          <button className="btn-outline" onClick={() => { setIdx(0); setSelected(null); setSubmit(false); setScore(0); setDone(false); }}>🔄 Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="mcq-wrap">
      <div className="progress-wrap">
        <div className="progress-labels"><span>Question {idx + 1} of {MCQ_QUESTIONS.length}</span><span>Score: {score}/{idx}</span></div>
        <div className="progress-track"><div className="progress-fill" style={{ width: `${(idx / MCQ_QUESTIONS.length) * 100}%` }} /></div>
      </div>

      <div className="mcq-card">
        <div className="mcq-qlabel">MULTIPLE CHOICE · QUESTION {idx + 1}</div>
        <div className="mcq-qtext">{q.q}</div>
      </div>

      <div className="mcq-options">
        {q.opts.map((opt, i) => {
          let extra = "";
          if (submitted) {
            if (i === q.ans)                        extra = "opt-correct";
            else if (i === selected && i !== q.ans) extra = "opt-wrong";
          } else if (i === selected) {
            extra = "opt-selected";
          }
          return (
            <button
              key={i}
              className={`mcq-opt ${extra}`}
              disabled={submitted}
              onClick={() => setSelected(i)}
            >
              <span className="opt-letter">
                {submitted && i === q.ans ? "✓" : submitted && i === selected ? "✗" : String.fromCharCode(65 + i)}
              </span>
              {opt}
            </button>
          );
        })}
      </div>

      {submitted && <div className="mcq-explain">💡 {q.explain}</div>}

      <div className="mcq-footer">
        <div className="score-chip">✓ {score} correct</div>
        {!submitted ? (
          <button className="btn-primary" disabled={selected === null} onClick={handleSubmit}>Submit</button>
        ) : (
          <button className="btn-primary" onClick={handleNext}>
            {idx < MCQ_QUESTIONS.length - 1 ? "Next →" : "See Results"}
          </button>
        )}
      </div>
    </div>
  );
}

function FITBMode() {
  const [idx, setIdx]           = useState(0);
  const [answer, setAnswer]     = useState("");
  const [submitted, setSubmit]  = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const q      = FITB_QUESTIONS[idx];
  const isCorrect = answer.trim().toLowerCase() === q.answer.toLowerCase();
  const parts  = q.template.split("___");

  const blankCls = !submitted ? "" : isCorrect ? "blank-correct" : "blank-wrong";
  const inputCls = !submitted ? "" : isCorrect ? "fitb-input-ok" : "fitb-input-fail";

  useEffect(() => {
    if (!submitted) setTimeout(() => inputRef.current?.focus(), 60);
  }, [idx, submitted]);

  function handleCheck() { if (answer.trim()) setSubmit(true); }

  function handleNext() {
    if (idx < FITB_QUESTIONS.length - 1) {
      setIdx(i => i + 1);
      setAnswer("");
      setSubmit(false);
    }
  }

  const [done, setDone] = useState(false);
  if (done) return (
    <div className="complete-wrap">
      <div className="complete-emoji">✏️</div>
      <h2 className="complete-title">All Done!</h2>
      <p className="complete-sub">You completed all {FITB_QUESTIONS.length} fill-in-the-blank questions.</p>
      <div className="complete-btns">
        <button className="btn-outline" onClick={() => { setIdx(0); setAnswer(""); setSubmit(false); setDone(false); }}>🔄 Retry</button>
      </div>
    </div>
  );

  return (
    <div className="fitb-wrap">
      <div className="progress-wrap">
        <div className="progress-labels"><span>Question {idx + 1} of {FITB_QUESTIONS.length}</span><span>Fill in the Blank</span></div>
        <div className="progress-track"><div className="progress-fill" style={{ width: `${(idx / FITB_QUESTIONS.length) * 100}%` }} /></div>
      </div>

      <div className="fitb-card">
        <div className="fitb-label">✏️ FILL IN THE BLANK</div>
        <div className="fitb-sentence">
          {parts[0]}
          <span className={`blank ${blankCls}`}>{answer || "_____"}</span>
          {parts[1]}
        </div>

        {!submitted ? (
          <>
            <div className="fitb-input-row">
              <input
                ref={inputRef}
                className={`fitb-input ${inputCls}`}
                placeholder="Type your answer..."
                value={answer}
                onChange={e => setAnswer(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") handleCheck(); }}
              />
              <button className="btn-primary" disabled={!answer.trim()} onClick={handleCheck}>Check</button>
            </div>
            <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 10 }}>💡 Pick a hint or type your own:</div>
            <div className="hint-row">
              {q.hints.map(h => (
                <button key={h} className="hint-chip" onClick={() => setAnswer(h)}>{h}</button>
              ))}
            </div>
          </>
        ) : (
          <div className={`fitb-result ${isCorrect ? "fitb-ok" : "fitb-fail"}`}>
            {isCorrect
              ? `✓ Correct! ${q.explain}`
              : `✗ Correct answer: "${q.answer}" — ${q.explain}`}
          </div>
        )}
      </div>

      <div className="fitb-footer">
        <span style={{ fontSize: 13, color: "var(--muted)" }}>
          Question {idx + 1} / {FITB_QUESTIONS.length}
        </span>
        {submitted && (
          <button
            className="btn-primary"
            onClick={() => { if (idx < FITB_QUESTIONS.length - 1) handleNext(); else setDone(true); }}
          >
            {idx < FITB_QUESTIONS.length - 1 ? "Next →" : "See Results"}
          </button>
        )}
      </div>
    </div>
  );
}

// ── Main Export ───────────────────────────────────────
export default function QuizMode() {
  const [mode, setMode] = useState<QuizMode>("flash");

  return (
    <div className="qz-root">
      <style>{STYLES}</style>

      {/* Header */}
      <div className="qz-header">
        <div style={{ flex: 1 }}>
          <h2>Sorting Algorithms</h2>
          <p>Merge Sort · {FLASHCARDS.length} cards</p>
        </div>
        <div className="mode-tabs">
          {(["flash", "mcq", "fitb"] as QuizMode[]).map(m => {
            const labels: Record<QuizMode, string> = { flash: "⚡ Flashcards", mcq: "🎯 MCQ", fitb: "✏️ Fill Blank" };
            return (
              <button
                key={m}
                className={`mode-tab ${mode === m ? "tab-active" : ""}`}
                onClick={() => setMode(m)}
              >
                {labels[m]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Body */}
      <div className="qz-body">
        {mode === "flash" && <FlashcardMode key="flash" />}
        {mode === "mcq"   && <MCQMode       key="mcq"   />}
        {mode === "fitb"  && <FITBMode      key="fitb"  />}
      </div>
    </div>
  );
}
