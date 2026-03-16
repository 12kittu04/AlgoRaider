import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { auth } from "../firebase/firebase";
import "./AuthModal.css";

interface AuthModalProps {
  onClose: () => void;
}

export default function AuthModal({ onClose }: AuthModalProps) {
  const [mode, setMode]           = useState<"login" | "signup">("login");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName]   = useState("");
  const [email, setEmail]         = useState("");
  const [password, setPassword]   = useState("");
  const [error, setError]         = useState("");
  const [loading, setLoading]     = useState(false);

  async function handleSubmit() {
    setError("");
    setLoading(true);
    try {
      if (mode === "signup") {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(credential.user, {
          displayName: `${firstName.trim()} ${lastName.trim()}`.trim(),
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      onClose();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Something went wrong";
      if (msg.includes("email-already-in-use")) setError("Email already in use.");
      else if (msg.includes("wrong-password"))  setError("Incorrect password.");
      else if (msg.includes("user-not-found"))  setError("No account with that email.");
      else if (msg.includes("weak-password"))   setError("Password must be 6+ characters.");
      else setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") handleSubmit();
  }

  const isDisabled =
    loading ||
    !email ||
    !password ||
    (mode === "signup" && (!firstName.trim() || !lastName.trim()));

  return (
    <div className="authmodal__overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="authmodal__modal">
        <button className="authmodal__close" onClick={onClose}>✕</button>

        <div className="authmodal__logo">
          <div className="authmodal__logo-icon">⚡</div>
          <span className="authmodal__logo-text">AlgoChat</span>
        </div>

        <div className="authmodal__tabs">
          <button
            className={`authmodal__tab ${mode === "login" ? "authmodal__tab--active" : ""}`}
            onClick={() => { setMode("login"); setError(""); }}
          >
            Sign in
          </button>
          <button
            className={`authmodal__tab ${mode === "signup" ? "authmodal__tab--active" : ""}`}
            onClick={() => { setMode("signup"); setError(""); }}
          >
            Create account
          </button>
        </div>

        <div className="authmodal__fields">
          {mode === "signup" && (
            <div className="authmodal__field-row">
              <div className="authmodal__field">
                <label className="authmodal__label">First name</label>
                <input
                  className="authmodal__input"
                  type="text"
                  placeholder="Jane"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  onKeyDown={handleKeyDown}
                  autoFocus
                />
              </div>
              <div className="authmodal__field">
                <label className="authmodal__label">Last name</label>
                <input
                  className="authmodal__input"
                  type="text"
                  placeholder="Doe"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
              </div>
            </div>
          )}

          <div className="authmodal__field">
            <label className="authmodal__label">Email</label>
            <input
              className="authmodal__input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus={mode === "login"}
            />
          </div>

          <div className="authmodal__field">
            <label className="authmodal__label">Password</label>
            <input
              className="authmodal__input"
              type="password"
              placeholder={mode === "signup" ? "Min. 6 characters" : "Your password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
        </div>

        {error && <p className="authmodal__error">{error}</p>}

        <button
          className={`authmodal__btn ${loading ? "authmodal__btn--loading" : ""}`}
          onClick={handleSubmit}
          disabled={isDisabled}
        >
          {loading ? "..." : mode === "login" ? "Sign in" : "Create account"}
        </button>

        <p className="authmodal__switch">
          {mode === "login" ? "Don't have an account? " : "Already have an account? "}
          <button
            className="authmodal__switch-btn"
            onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }}
          >
            {mode === "login" ? "Sign up" : "Sign in"}
          </button>
        </p>
      </div>
    </div>
  );
}