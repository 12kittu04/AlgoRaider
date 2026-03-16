import { useState } from "react";
import { useAuth } from "../firebase/useAuth";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebase";
import AuthModal from "./AuthModal";
import "./FrontPage.css";

interface FrontPageProps {
  onStart: () => void;
}

const FEATURES = [
  { icon: "⚡", title: "Algorithm Explanations", desc: "Step-by-step breakdowns with code examples" },
  { icon: "🧠", title: "Quiz Mode",              desc: "Test your understanding with instant feedback" },
  { icon: "📎", title: "File Uploads",           desc: "Attach code files for targeted help" },
];

export default function FrontPage({ onStart }: FrontPageProps) {
  const { user } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <div className="frontpage">
      <div className="frontpage__glow frontpage__glow--1" />
      <div className="frontpage__glow frontpage__glow--2" />

      {/* Top bar */}
      <header className="frontpage__topbar">
        <div className="frontpage__topbar-logo">
          <div className="frontpage__logo-icon-sm">⚡</div>
          <span className="frontpage__topbar-name">AlgoChat</span>
        </div>

        {user ? (
          <div className="frontpage__user-chip">
            <div className="frontpage__user-avatar">
              {user.email?.[0].toUpperCase()}
            </div>
            <span className="frontpage__user-email">{user.email}</span>
            <button
              className="frontpage__signout"
              onClick={() => signOut(auth)}
            >
              Sign out
            </button>
          </div>
        ) : (
          <button
            className="frontpage__user-btn"
            onClick={() => setAuthOpen(true)}
            aria-label="Sign in"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            <span>Sign in</span>
          </button>
        )}
      </header>

      <main className="frontpage__main">
        <div className="frontpage__logo">
          <div className="frontpage__logo-icon">⚡</div>
          <span className="frontpage__logo-text">AlgoChat</span>
        </div>

        <h1 className="frontpage__headline">
          Master Algorithms <br />
          <span className="frontpage__headline-accent">One Conversation at a Time</span>
        </h1>

        <p className="frontpage__sub">
          Your AI-powered algorithm tutor. Ask questions, explore code,
          and quiz yourself — all in one place.
        </p>

        <div className="frontpage__features">
          {FEATURES.map((f) => (
            <div key={f.title} className="frontpage__feature">
              <span className="frontpage__feature-icon">{f.icon}</span>
              <div>
                <div className="frontpage__feature-title">{f.title}</div>
                <div className="frontpage__feature-desc">{f.desc}</div>
              </div>
            </div>
          ))}
        </div>

        <button className="frontpage__cta" onClick={onStart}>
          Start Learning →
        </button>
        <p className="frontpage__hint">Try instantly. Sign-up required after 3 prompts</p>
      </main>

      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </div>
  );
}