import { useState, useRef, useEffect } from "react";
import { useAuth } from "../firebase/useAuth";
import { signOut, getIdToken } from "firebase/auth";import { auth } from "../firebase/firebase";
import AuthModal from "./AuthModal";
import Sidebar from "./Sidebar";
import MessageContent from "../components/messagecontent";
import QuizMode from "../components/quizmode";
import FileChip from "../components/filechip";
import AlgorithmVisualizer from "./AlgorithmVisualizer";
import {SUGGESTED_PROMPTS, CONTEXT_TAGS } from "../assets/mockdata";
import type { Message } from "../types";
import "./ChatPage.css";


interface ChatProps {
  onNewChat?: () => void;
  userName?: string;
}



export default function ChatPage({ onNewChat, userName = "Guest User" }: ChatProps) {
const [messages, setMessages] = useState<Message[]>([]);  const [input, setInput]           = useState("");
  const [files, setFiles]           = useState<File[]>([]);
  const [quizOpen, setQuizOpen]     = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [typing, setTyping]         = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [showViz, setShowViz]             = useState(false);
  const [vizFullscreen, setVizFullscreen] = useState(false);
  const { user } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
const endRef  = useRef<HTMLDivElement>(null);
const [refreshSidebar, setRefreshSidebar] = useState(0);


const [conversationId, setConversationId] = useState(`conv_${Date.now()}`);
async function handleLoadChat(convId: string) {
  try {
    const token = await getIdToken(user!);
    const res = await fetch(`${import.meta.env.VITE_API_URL}/api/conversations/${convId}`, {
      headers: { "Authorization": `Bearer ${token}` }
    });
    const data = await res.json();

    const loaded: Message[] = data.history.map((h: any, i: number) => ({
      id: i,
      role: h.role === "user" ? "user" : "bot",
      content: h.content,
      time: "",
    }));

    setMessages(loaded);
    setConversationId(convId);
  } catch (err) {
    console.error("Failed to load conversation", err);
  }
}
useEffect(() => {
  if (user?.uid) {
    setConversationId(`conv_${user.uid}_${Date.now()}`);
  }
}, [user?.uid]);


function handleNewChat() {
  setConversationId(`conv_${user?.uid}_${Date.now()}`);
  setMessages([]);
  onNewChat?.();
}


const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .join("")
    .toUpperCase();


  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);


  async function handleSend() {
    const msg = input.trim();
    if (!msg && files.length === 0) return;

  if (!user) {
    setAuthOpen(true);
    return;
  }
    const userMsg: Message = {
      id: Date.now(),
      role: "user",
      content: msg || "📎 Attached files",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      attachments: files.map((f) => f.name),
    };

    setMessages((m) => [...m, userMsg]);
    setInput("");
    setFiles([]);
    setTyping(true);

    try {
      const token = await getIdToken(user!);

      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: msg,
          conversation_id: conversationId,
          user_id: user.uid,
        }),
      });

      const data = await res.json();

      setMessages((m) => [
        ...m,
        {
          id: Date.now() + 1,
          role: "bot",
          content: data.message,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        {
          id: Date.now() + 1,
          role: "bot",
          content: "⚠️ The tutor is temporarily unavailable. Please try again.",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setTyping(false);
      setRefreshSidebar((r) => r + 1);
    }
  }


  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }


  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files) return;
    setFiles((f) => [...f, ...Array.from(e.target.files!)]);
    e.target.value = "";
  }


  return (
    <div className="chat">
      {sidebarOpen && (
        <Sidebar
          userName={user?.displayName || user?.email || "Guest User"}
          onNewChat={handleNewChat}
          onLoadChat={handleLoadChat}
          refreshTrigger={refreshSidebar}
        />
      )}
      <div className="chat__main">
        {/* Header */}
        <header className="chat__header">
          <button className="chat__icon-btn" onClick={() => setSidebarOpen((o) => !o)}>☰</button>

          <div className="chat__header-info">
            <div className="chat__header-title">Merge Sort Deep Dive</div>
            <div className="chat__header-status">
              <span className="chat__status-dot" />
              AlgoBot is ready
            </div>
          </div>

          <button className="chat__quiz-btn" onClick={() => setQuizOpen(true)}>
            🧠 Quiz Mode
          </button>
          <button className="chat__viz-btn" onClick={() => setShowViz((v) => !v)}>
            📊 Visualizer
          </button>
          {user ? (
            <div className="chat__user-chip">
              <div className="chat__user-avatar">
                {user.displayName
                  ? user.displayName.split(" ").map((n) => n[0]).join("").toUpperCase()
                  : user.email?.[0].toUpperCase()}
              </div>
              <button className="chat__signout" onClick={() => signOut(auth)}>
                Sign out
              </button>
            </div>
          ) : (
            <button
              className="chat__icon-btn"
              onClick={() => setAuthOpen(true)}
              title="Sign in"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </button>
          )}
        </header>

        {/* Context chips */}
        <div className="chat__tags">
          {CONTEXT_TAGS.map((tag) => (
            <span key={tag} className="chat__tag">{tag}</span>
          ))}
          <span className="chat__tag chat__tag--accent">📎 2 files attached</span>
        </div>

        {/* Messages */}
        <div className="chat__messages">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`chat__row ${msg.role === "user" ? "chat__row--user" : ""}`}
            >
              <div className={`chat__avatar ${msg.role === "bot" ? "chat__avatar--bot" : ""}`}>
                {msg.role === "bot" ? "⚡" : getInitials(userName)}
              </div>
              <div className={`chat__bubble-wrap ${msg.role === "user" ? "chat__bubble-wrap--user" : ""}`}>
                <div className="chat__meta">
                  {msg.role === "bot" ? "AlgoBot" : "You"} · {msg.time}
                </div>
                <div className="chat__bubbles-row">
                  <div className={`chat__bubble ${msg.role === "user" ? "chat__bubble--user" : ""}`}>
                    <MessageContent content={msg.content} />
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="chat__attachments">
                        {msg.attachments.map((a) => (
                          <span key={a} className="chat__attachment">📎 {a}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  {msg.image && (
                    <div className="chat__bubble chat__bubble--image">
                      <img src={msg.image} alt="visual" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {typing && (
            <div className="chat__row">
              <div className="chat__avatar chat__avatar--bot">⚡</div>
              <div className="chat__typing">
                {[0, 0.2, 0.4].map((d, i) => (
                  <div key={i} className="chat__typing-dot" style={{ animationDelay: `${d}s` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input area */}
        <div className="chat__input-area">
          {files.length > 0 && (
            <div className="chat__files">
              {files.map((f, i) => (
                <FileChip
                  key={i}
                  name={f.name}
                  onRemove={() => setFiles((fs) => fs.filter((_, j) => j !== i))}
                />
              ))}
            </div>
          )}

          <div className="chat__input-box">
            <input
              ref={fileRef}
              type="file"
              multiple
              accept=".pdf,.py,.txt,.md,.js,.ts,.tsx,.cpp,.java"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
            <button className="chat__icon-btn" onClick={() => fileRef.current?.click()} title="Attach file">
              📎
            </button>

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about any algorithm... (Shift+Enter for new line)"
              rows={1}
              className="chat__textarea"
            />

            <button className="chat__icon-btn" onClick={() => setQuizOpen(true)} title="Start Quiz">
              🧠
            </button>

            <button
              className={`chat__send ${input.trim() || files.length > 0 ? "chat__send--active" : ""}`}
              onClick={handleSend}
            >
              ↑
            </button>
          </div>

          <div className="chat__suggestions">
            {SUGGESTED_PROMPTS.map((s) => (
              <button key={s} className="chat__suggestion" onClick={() => setInput(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Side panel — sits next to chat, chat narrows naturally */}
      {showViz && !vizFullscreen && (
        <div className="chat__viz-panel">
          <AlgorithmVisualizer
            onClose={() => setShowViz(false)}
            isFullscreen={false}
            onToggleFullscreen={() => setVizFullscreen(true)}
          />
        </div>
      )}

      {/* Fullscreen — covers full viewport */}
      {showViz && vizFullscreen && (
        <AlgorithmVisualizer
          onClose={() => { setShowViz(false); setVizFullscreen(false); }}
          isFullscreen={true}
          onToggleFullscreen={() => setVizFullscreen(false)}
        />
      )}

      {quizOpen && <QuizMode onClose={() => setQuizOpen(false)} />}
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </div>
  );
}