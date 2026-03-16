import { useState } from "react";
import { QUIZ_QUESTIONS } from "../assets/mockdata";
import "./QuizMode.css";

interface QuizModeProps {
  onClose: () => void;
}

export default function QuizMode({ onClose }: QuizModeProps) {
  const [current, setCurrent]   = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore]       = useState(0);
  const [done, setDone]         = useState(false);

  const q = QUIZ_QUESTIONS[current];

  function handleSelect(i: number) {
    if (submitted) return;
    setSelected(i);
  }

  function handleSubmit() {
    if (selected === null) return;
    setSubmitted(true);
    if (selected === q.answer) setScore((s) => s + 1);
  }

  function handleNext() {
    if (current < QUIZ_QUESTIONS.length - 1) {
      setCurrent((c) => c + 1);
      setSelected(null);
      setSubmitted(false);
    } else {
      setDone(true);
    }
  }

  function handleRetry() {
    setCurrent(0);
    setSelected(null);
    setSubmitted(false);
    setDone(false);
    setScore(0);
  }

  function getOptionClass(i: number) {
    if (!submitted) return `quiz__option${selected === i ? " quiz__option--selected" : ""}`;
    if (i === q.answer) return "quiz__option quiz__option--correct";
    if (selected === i)  return "quiz__option quiz__option--wrong";
    return "quiz__option";
  }

  return (
    <div className="quiz__overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="quiz__modal">
        <button className="quiz__close" onClick={onClose}>✕</button>

        {!done ? (
          <>
            <div className="quiz__header">
              <span className="quiz__badge">QUIZ MODE</span>
              <span className="quiz__counter">
                Question {current + 1} of {QUIZ_QUESTIONS.length}
              </span>
              <div className="quiz__dots">
                {QUIZ_QUESTIONS.map((_, i) => (
                  <div
                    key={i}
                    className={`quiz__dot${
                      i < current ? " quiz__dot--done" :
                      i === current ? " quiz__dot--active" : ""
                    }`}
                  />
                ))}
              </div>
            </div>

            <p className="quiz__question">{q.q}</p>

            <div className="quiz__options">
              {q.options.map((opt, i) => (
                <button key={i} className={getOptionClass(i)} onClick={() => handleSelect(i)}>
                  <span className="quiz__option-letter">
                    {submitted && i === q.answer ? "✓" :
                     submitted && selected === i  ? "✗" :
                     String.fromCharCode(65 + i)}
                  </span>
                  {opt}
                </button>
              ))}
            </div>

            {submitted && (
              <div className="quiz__explanation">💡 {q.explanation}</div>
            )}

            <div className="quiz__actions">
              {!submitted ? (
                <button
                  className={`quiz__btn ${selected !== null ? "quiz__btn--primary" : "quiz__btn--disabled"}`}
                  onClick={handleSubmit}
                  disabled={selected === null}
                >
                  Submit Answer
                </button>
              ) : (
                <button className="quiz__btn quiz__btn--primary" onClick={handleNext}>
                  {current < QUIZ_QUESTIONS.length - 1 ? "Next Question →" : "See Results →"}
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="quiz__results">
            <div className="quiz__trophy">
              {score === QUIZ_QUESTIONS.length ? "🏆" : score >= 2 ? "🎯" : "📚"}
            </div>
            <h2 className="quiz__results-title">Quiz Complete!</h2>
            <p className="quiz__results-sub">
              You scored <span className="quiz__results-score">{score}/{QUIZ_QUESTIONS.length}</span> on Merge Sort
            </p>
            <div className={`quiz__mastery${score === QUIZ_QUESTIONS.length ? " quiz__mastery--full" : ""}`}>
              {score === QUIZ_QUESTIONS.length ? "✓ Mastery Level" : "→ Keep Practicing"}
            </div>
            <div className="quiz__actions">
              <button className="quiz__btn quiz__btn--outline" onClick={onClose}>Back to Chat</button>
              <button className="quiz__btn quiz__btn--primary" onClick={handleRetry}>Retry Quiz</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}