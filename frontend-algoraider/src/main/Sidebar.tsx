import { useEffect, useState } from "react";
import { getIdToken } from "firebase/auth";
import { auth } from "../firebase/firebase";
import "./Sidebar.css";

interface SidebarProps {
  onNewChat?: () => void;
  onLoadChat?: (conversationId: string) => void;
  userName?: string;
  refreshTrigger?: number;
}

interface Conversation {
  conversation_id: string;
  first_message: string;
}

export default function Sidebar({ onNewChat, onLoadChat, userName = "Guest User", refreshTrigger}: SidebarProps) {
    const [conversations, setConversations] = useState<Conversation[]>([]);

 const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
  

 useEffect(() => {
    async function fetchConversations() {
      try {
        const user = auth.currentUser;
        if (!user) return;

        const token = await getIdToken(user);

        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/api/conversations`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await res.json();
        setConversations(data.conversations ?? []);
      } catch (err) {
        console.error("Failed to fetch conversations", err);
      }
    }

    fetchConversations();
  }, [refreshTrigger]);
 return (
    <aside className="sidebar">
      <div className="sidebar__logo">
        <div className="sidebar__logo-icon">⚡</div>
        <div>
          <div className="sidebar__logo-title">AlgoChat</div>
          <div className="sidebar__logo-sub">ALGORITHM TUTOR</div>
        </div>
      </div>

      <div className="sidebar__new">
        <button type="button" className="sidebar__new-btn" onClick={onNewChat}>
          <span>+</span> New conversation
        </button>
      </div>

      <nav className="sidebar__nav">
        <div className="sidebar__section-label">RECENT</div>
        {conversations.map((c) => (
          <div
            key={c.conversation_id}
            className="sidebar__item"
            onClick={() => onLoadChat?.(c.conversation_id)}
            style={{ cursor: "pointer" }}
          >
            <span>💬</span>
            <div className="sidebar__item-text">
              <div className="sidebar__item-title">{c.first_message}</div>
            </div>
          </div>
        ))}
      </nav>

      <div className="sidebar__user">
        <div className="sidebar__avatar">{getInitials(userName)}</div>
        <div>
          <div className="sidebar__user-name">{userName}</div>
        </div>
        <span className="sidebar__settings">⚙</span>
      </div>
    </aside>
  );
}