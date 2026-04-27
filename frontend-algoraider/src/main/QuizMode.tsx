import { useState, useEffect, useRef } from "react";
import './QuizMode.css';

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
        <div className="progres
