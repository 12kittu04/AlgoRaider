import { useState, useEffect, useCallback } from "react";
import { getIdToken } from "firebase/auth";
import { useAuth } from "../firebase/useAuth";
import './QuizMode.css';

// ── Types ─────────────────────────────────────────────
type QuizMode = "flash" | "mcq" | "fitb";

interface Flashcard   { q: string; a: string; detail: string; code?: string; }
interface MCQQuestion { q: string; opts: string[]; ans: number; explain: string; }
interface FITBQuestion { template: string; answer: string; hints: string[]; explain: string; }

interface GeneratedQuestions {
  topic: string;
  flashcards: Flashcard[];
  mcq: MCQQuestion[];
  fitb: FITBQuestion[];
}

// ── Props ─────────────────────────────────────────────
interface QuizModeProps {
  onClose: () => void;
  topic?: string; // passed in from chat context — e.g. "Bubble Sort"
}

// ── AI fetch helper ───────────────────────────────────
async function fetchAI(user: any, prompt: string): Promise<string> {
  const token = await getIdToken(user);
  const res   = await fetch(`${import.meta.env.VITE_API_URL}/api/chat`, {
    method:  "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
    body:    JSON.stringify({ message: prompt, conversation_id: `quiz_gen_${Date.now()}`, user_id: user.uid }),
  });
  const data = await res.json();
  return data.message ?? "";
}

// ── Question Generator ────────────────────────────────
async function generateQuestions(user: any, topic: string): Promise<GeneratedQuestions> {
  const prompt = `You are a CS tutor. Generate quiz questions about: "${topic}".

Return ONLY valid JSON (no markdown, no explanation) in this exact shape:
{
  "topic": "${topic}",
  "flashcards": [
    { "q": "question text", "a": "answer text", "detail": "1-2 sentence deeper explanation", "code": "optional short code snippet or empty string" }
  ],
  "mcq": [
    { "q": "question text", "opts": ["A","B","C","D"], "ans": 0, "explain": "why correct answer is right" }
  ],
  "fitb": [
    { "template": "sentence with ___ blank", "answer": "word or phrase", "hints": ["correct","wrong1","wrong2","wrong3"], "explain": "brief explanation" }
  ]
}

Rules:
- flashcards: exactly 6 items
- mcq: exactly 5 items, ans is 0-based index of correct option
- fitb: exactly 5 items, hints[0] must be the correct answer
- All questions must be about "${topic}" specifically
- code field: include a short relevant snippet if helpful, otherwise use ""
- Return ONLY the JSON object, nothing else`;

  const raw = await fetchAI(user, prompt);

  // Strip markdown code fences if AI wraps in ```json ... ```
  const cleaned = raw.replace(/^```(?:json)?\n?/i, "").replace(/\n?```$/, "").trim();
  return JSON.parse(cleaned) as GeneratedQuestions;
}

// ── useAI explanation hook ────────────────────────────
function useAI() {
  const { user } = useAuth();
  const [aiText, setAiText]       = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  async function askAI(prompt: string) {
    if (!user) { setAiText("Please sign in to use AI explanations."); return; }
    setAiLoading(true);
    setAiText(null);
    try {
      const reply = await fetchAI(user, prompt);
      setAiText(reply || "No response from AI.");
    } catch {
      setAiText("⚠️ AI tutor is temporarily unavailable. Please try again.");
    } finally {
      setAiLoading(false);
    }
  }

  function clearAI() { setAiText(null); }
  return { aiText, aiLoading, askAI, clearAI };
}

// ── AI Panel UI ───────────────────────────────────────
function AIPanel({ aiText, aiLoading, onClose }: { aiText: string | null; aiLoading: boolean; onClose: () => void }) {
  if (!aiLoading && !aiText) return null;
  return (
    <div className="ai-panel">
      <div className="ai-panel-header">
        <span className="ai-panel-title">⚡ AlgoBot</span>
        <button className="ai-panel-close" onClick={onClose}>✕</button>
      </div>
      {aiLoading
        ? <div className="ai-typing">
            <span className="ai-dot" style={{ animationDelay: "0s" }} />
            <span className="ai-dot" style={{ animationDelay: "0.2s" }} />
            <span className="ai-dot" style={{ animationDelay: "0.4s" }} />
          </div>
        : <p className="ai-panel-text">{aiText}</p>}
    </div>
  );
}

// ── Loading Screen ────────────────────────────────────
function GeneratingScreen({ topic }: { topic: string }) {
  return (
    <div className="gen-screen">
      <div className="gen-spinner" />
      <p className="gen-title">Generating questions…</p>
      <p className="gen-sub">AlgoBot is building a quiz on <strong>{topic}</strong></p>
    </div>
  );
}

// ── Error Screen ──────────────────────────────────────
function ErrorScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="gen-screen">
      <div className="gen-error-icon">⚠️</div>
      <p className="gen-title">Couldn't generate questions</p>
      <p className="gen-sub">Check your connection and try again.</p>
      <button className="btn-primary" style={{ marginTop: 20 }} onClick={onRetry}>Retry</button>
    </div>
  );
}

// ── Topic Input Screen ────────────────────────────────
function TopicInputScreen({ defaultTopic, onGenerate }: { defaultTopic: string; onGenerate: (t: string) => void }) {
  const [val, setVal] = useState(defaultTopic);
  return (
    <div className="gen-screen">
      <div className="gen-bot-icon">🤖</div>
      <p className="gen-title">What do you want to study?</p>
      <p className="gen-sub">AlgoBot will generate fresh flashcards, MCQs, and fill-in-the-blanks for any CS topic.</p>
      <div className="topic-input-row">
        <input
          className="topic-input"
          value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => e.key === "Enter" && val.trim() && onGenerate(val.trim())}
          placeholder="e.g. Bubble Sort, Binary Trees, Dijkstra…"
          autoFocus
        />
        <button className="btn-primary" onClick={() => val.trim() && onGenerate(val.trim())}>
          Generate →
        </button>
      </div>
      <div className="topic-chips">
        {["Bubble Sort","Binary Search","Linked Lists","Quick Sort","BFS & DFS","Dynamic Programming"].map(t => (
          <button key={t} className="hint-chip" onClick={() => onGenerate(t)}>{t}</button>
        ))}
      </div>
    </div>
  );
}

// ── Flashcard Mode ────────────────────────────────────
function FlashcardMode({ cards, topic }: { cards: Flashcard[]; topic: string }) {
  const [idx, setIdx]      = useState(0);
  const [flipped, setFlip] = useState(false);
  const [done, setDone]    = useState(false);
  const { aiText, aiLoading, askAI, clearAI } = useAI();

  const card = cards[idx];
  const pct  = Math.round((idx / cards.length) * 100);

  function handleAnswer() {
    clearAI();
    if (idx < cards.length - 1) { setIdx(i => i + 1); setFlip(false); }
    else setDone(true);
  }

  function handleNav(dir: number) {
    clearAI();
    setIdx(i => Math.max(0, Math.min(cards.length - 1, i + dir)));
    setFlip(false);
  }

  if (done) return (
    <div className="complete-wrap">
      <div className="complete-emoji bounce">🎉</div>
      <h2 className="complete-title">Set Complete!</h2>
      <p className="complete-sub">You reviewed all {cards.length} {topic} flashcards.</p>
      <div className="complete-btns">
        <button className="btn-outline" onClick={() => { setIdx(0); setFlip(false); setDone(false); clearAI(); }}>🔄 Restart</button>
      </div>
    </div>
  );

  return (
    <div className="flash-wrap">
      <div className="progress-wrap">
        <div className="progress-labels"><span>{idx} / {cards.length} reviewed</span><span>{pct}%</span></div>
        <div className="progress-track"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
      </div>

      <p className="flip-hint">👆 Click the card to reveal the answer</p>

      <div className={`card-scene ${flipped ? "card-flipped" : ""}`} onClick={() => setFlip(f => !f)}>
        <div className="card-inner">
          <div className="card-face card-front">
            <div className="card-badge front-badge">QUESTION {idx + 1} of {cards.length}</div>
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

      <div className="ai-ask-row">
        <button className="ai-ask-btn" disabled={aiLoading}
          onClick={() => askAI(`Explain this ${topic} flashcard deeper: Q: "${card.q}" A: "${card.a}". Be concise and educational.`)}>
          {aiLoading ? "⟳ Asking AI…" : "⚡ Ask AI to explain this"}
        </button>
      </div>

      <AIPanel aiText={aiText} aiLoading={aiLoading} onClose={clearAI} />

      {flipped && (
        <div className="card-actions">
          <button className="card-btn btn-still" onClick={() => { clearAI(); handleAnswer(); }}>✗ Still Learning</button>
          <button className="card-btn btn-gotit"  onClick={() => { clearAI(); handleAnswer(); }}>✓ Got It!</button>
        </div>
      )}

      <div className="card-nav">
        <button className="nav-arrow" onClick={() => handleNav(-1)} disabled={idx === 0}>‹</button>
        <span className="nav-count">{idx + 1} / {cards.length}</span>
        <button className="nav-arrow" onClick={() => handleNav(1)} disabled={idx === cards.length - 1}>›</button>
      </div>
    </div>
  );
}

// ── MCQ Mode ──────────────────────────────────────────
function MCQMode({ questions, topic }: { questions: MCQQuestion[]; topic: string }) {
  const [idx, setIdx]           = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmit]  = useState(false);
  const [score, setScore]       = useState(0);
  const [done, setDone]         = useState(false);
  const { aiText, aiLoading, askAI, clearAI } = useAI();

  const q = questions[idx];

  function handleSubmit() {
    if (selected === null) return;
    setSubmit(true);
    const correct = selected === q.ans;
    if (correct) setScore(s => s + 1);
    if (!correct)
      askAI(`I got this ${topic} MCQ wrong. Q: "${q.q}". I chose "${q.opts[selected]}" but correct is "${q.opts[q.ans]}". Explain why in 2-3 sentences.`);
  }

  function handleNext() {
    clearAI();
    if (idx < questions.length - 1) { setIdx(i => i + 1); setSelected(null); setSubmit(false); }
    else setDone(true);
  }

  if (done) {
    const pct   = Math.round((score / questions.length) * 100);
    const emoji = pct === 100 ? "🏆" : pct >= 80 ? "🎯" : "📚";
    return (
      <div className="complete-wrap">
        <div className="complete-emoji">{emoji}</div>
        <h2 className="complete-title">{pct === 100 ? "Perfect Score!" : pct >= 80 ? "Great Job!" : "Keep Practicing"}</h2>
        <div className="complete-score">{score} / {questions.length}</div>
        <p className="complete-sub">{pct}% correct on {topic} MCQ</p>
        <div className="complete-btns">
          <button className="btn-outline" onClick={() => { setIdx(0); setSelected(null); setSubmit(false); setScore(0); setDone(false); clearAI(); }}>🔄 Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="mcq-wrap">
      <div className="progress-wrap">
        <div className="progress-labels"><span>Question {idx + 1} of {questions.length}</span><span>Score: {score}/{idx}</span></div>
        <div className="progress-track"><div className="progress-fill" style={{ width: `${(idx / questions.length) * 100}%` }} /></div>
      </div>

      <div className="mcq-card">
        <div className="mcq-qlabel">QUESTION {idx + 1}</div>
        <div className="mcq-qtext">{q.q}</div>
      </div>

      <div className="mcq-options">
        {q.opts.map((opt, i) => {
          let cls = "mcq-opt";
          if (submitted) {
            if (i === q.ans)         cls += " opt-correct";
            else if (i === selected) cls += " opt-wrong";
          } else if (i === selected) cls += " opt-selected";
          return (
            <button key={i} className={cls} onClick={() => !submitted && setSelected(i)} disabled={submitted}>
              <span className="opt-letter">{String.fromCharCode(65 + i)}</span>{opt}
            </button>
          );
        })}
      </div>

      {submitted && (
        <div className={selected === q.ans ? "mcq-explain-correct" : "mcq-explain-wrong"}>
          {selected === q.ans ? "✓ Correct! " : "✗ Incorrect. "}{q.explain}
        </div>
      )}

      <AIPanel aiText={aiText} aiLoading={aiLoading} onClose={clearAI} />

      <div className="mcq-footer">
        {!submitted
          ? <button className="btn-primary" onClick={handleSubmit} disabled={selected === null}>Submit Answer</button>
          : <button className="btn-primary" onClick={handleNext}>{idx < questions.length - 1 ? "Next →" : "See Results"}</button>}
        {submitted && (
          <button className="ai-ask-btn" disabled={aiLoading}
            onClick={() => askAI(`Give me a deeper explanation for this ${topic} question: "${q.q}". Correct answer: "${q.opts[q.ans]}".`)}>
            {aiLoading ? "⟳ Asking…" : "⚡ Explain more"}
          </button>
        )}
      </div>
    </div>
  );
}

// ── FITB Mode ─────────────────────────────────────────
function FITBMode({ questions, topic }: { questions: FITBQuestion[]; topic: string }) {
  const [idx, setIdx]          = useState(0);
  const [input, setInput]      = useState("");
  const [submitted, setSubmit] = useState(false);
  const [score, setScore]      = useState(0);
  const [done, setDone]        = useState(false);
  const { aiText, aiLoading, askAI, clearAI } = useAI();

  const q         = questions[idx];
  const isCorrect = submitted && input.trim().toLowerCase() === q.answer.toLowerCase();
  const isWrong   = submitted && !isCorrect;

  function handleSubmit() {
    if (!input.trim()) return;
    setSubmit(true);
    if (input.trim().toLowerCase() === q.answer.toLowerCase()) setScore(s => s + 1);
    else askAI(`I got a ${topic} fill-in-the-blank wrong. Sentence: "${q.template}". I answered "${input}" but correct is "${q.answer}". Explain why in 2-3 sentences.`);
  }

  function handleNext() {
    clearAI(); setInput(""); setSubmit(false);
    if (idx < questions.length - 1) setIdx(i => i + 1);
    else setDone(true);
  }

  if (done) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="complete-wrap">
        <div className="complete-emoji">✏️</div>
        <h2 className="complete-title">{pct === 100 ? "Perfect!" : pct >= 80 ? "Well Done!" : "Keep Practicing"}</h2>
        <div className="complete-score">{score} / {questions.length}</div>
        <p className="complete-sub">{pct}% correct on {topic} Fill in the Blank</p>
        <div className="complete-btns">
          <button className="btn-outline" onClick={() => { setIdx(0); setInput(""); setSubmit(false); setScore(0); setDone(false); clearAI(); }}>🔄 Retry</button>
        </div>
      </div>
    );
  }

  const parts = q.template.split("___");

  return (
    <div className="fitb-wrap">
      <div className="progress-wrap">
        <div className="progress-labels"><span>Question {idx + 1} of {questions.length}</span><span>Score: {score}/{idx}</span></div>
        <div className="progress-track"><div className="progress-fill" style={{ width: `${(idx / questions.length) * 100}%` }} /></div>
      </div>

      <div className="fitb-card">
        <div className="fitb-label">FILL IN THE BLANK</div>
        <div className="fitb-sentence">
          {parts[0]}
          <span className={`blank ${isCorrect ? "blank-correct" : isWrong ? "blank-wrong" : ""}`}>
            {submitted ? (isCorrect ? input : q.answer) : (input || "___")}
          </span>
          {parts[1]}
        </div>

        <div className="fitb-input-row">
          <input
            className={`fitb-input ${isCorrect ? "fitb-input-ok" : isWrong ? "fitb-input-fail" : ""}`}
            value={input}
            onChange={e => !submitted && setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && !submitted && handleSubmit()}
            placeholder="Type your answer…"
            disabled={submitted}
            autoFocus
          />
          {!submitted && (
            <button className="btn-primary" onClick={handleSubmit} disabled={!input.trim()}>Check</button>
          )}
        </div>

        {!submitted && (
          <div className="hint-row">
            {q.hints.map((h, i) => (
              <button key={i} className="hint-chip" onClick={() => setInput(h)}>{h}</button>
            ))}
          </div>
        )}

        {submitted && (
          <div className={`fitb-result ${isCorrect ? "fitb-ok" : "fitb-fail"}`}>
            {isCorrect ? `✓ Correct! ${q.explain}` : `✗ The answer is "${q.answer}". ${q.explain}`}
          </div>
        )}
      </div>

      <AIPanel aiText={aiText} aiLoading={aiLoading} onClose={clearAI} />

      <div className="fitb-footer">
        {!submitted ? (
          <button className="ai-ask-btn" disabled={aiLoading}
            onClick={() => askAI(`Give me a hint (not the answer) for this ${topic} fill-in-the-blank: "${q.template}"`)}>
            {aiLoading ? "⟳ Thinking…" : "⚡ AI Hint"}
          </button>
        ) : (
          <button className="btn-primary" onClick={handleNext}>
            {idx < questions.length - 1 ? "Next →" : "See Results"}
          </button>
        )}
      </div>
    </div>
  );
}

// ── Root Component ────────────────────────────────────
export default function QuizMode({ onClose, topic: initialTopic = "" }: QuizModeProps) {
  const { user } = useAuth();
  const [mode, setMode]           = useState<QuizMode>("flash");
  const [topic, setTopic]         = useState(initialTopic);
  const [questions, setQuestions] = useState<GeneratedQuestions | null>(null);
  const [status, setStatus]       = useState<"input" | "loading" | "ready" | "error">(
    initialTopic ? "loading" : "input"
  );

  useEffect(() => {
    if (initialTopic) generate(initialTopic);
  }, []);

  async function generate(t: string) {
    if (!user) return;
    setTopic(t);
    setStatus("loading");
    setQuestions(null);
    try {
      const q = await generateQuestions(user, t);
      setQuestions(q);
      setStatus("ready");
      setMode("flash");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="qz-root">
      <div className="qz-header">
        <button className="quiz-back" onClick={onClose}>← Back</button>
        <div className="qz-header-info">
          <h2>{status === "ready" && questions ? questions.topic : "Quiz Mode"}</h2>
          <p>{status === "ready" ? `AI-generated · ${questions?.flashcards.length ?? 0} flashcards` : "AI-powered quiz"}</p>
        </div>

        {status === "ready" && (
          <div className="mode-tabs">
            <button className={`mode-tab ${mode === "flash" ? "tab-active" : ""}`} onClick={() => setMode("flash")}>⚡ Flashcards</button>
            <button className={`mode-tab ${mode === "mcq"   ? "tab-active" : ""}`} onClick={() => setMode("mcq")}>🎯 MCQ</button>
            <button className={`mode-tab ${mode === "fitb"  ? "tab-active" : ""}`} onClick={() => setMode("fitb")}>✏️ Fill Blank</button>
          </div>
        )}

        {status === "ready" && (
          <button className="btn-outline change-topic-btn" onClick={() => setStatus("input")}>
            🔄 New Topic
          </button>
        )}
      </div>

      <div className="qz-body">
        {status === "input"   && <TopicInputScreen defaultTopic={topic} onGenerate={generate} />}
        {status === "loading" && <GeneratingScreen topic={topic} />}
        {status === "error"   && <ErrorScreen onRetry={() => generate(topic)} />}
        {status === "ready" && questions && (
          <>
            {mode === "flash" && <FlashcardMode cards={questions.flashcards} topic={questions.topic} />}
            {mode === "mcq"   && <MCQMode questions={questions.mcq}           topic={questions.topic} />}
            {mode === "fitb"  && <FITBMode questions={questions.fitb}         topic={questions.topic} />}
          </>
        )}
      </div>
    </div>
  );
}
'''

with open('/root/QuizMode.tsx', 'w') as f:
    f.write(code)
print(f"Written: {len(code.splitlines())} lines")