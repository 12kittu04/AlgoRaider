import { CONVERSATIONS } from "../assets/mockdata";
import "./Sidebar.css";
interface SidebarProps {
  onNewChat?: () => void;
  userName?: string;
}



export default function Sidebar({ onNewChat, userName = "Guest User" }: SidebarProps) {
  
 const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
  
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
        <button className="sidebar__new-btn" onClick={onNewChat}>
          <span>+</span> New conversation
        </button>
      </div>

      <nav className="sidebar__nav">
        <div className="sidebar__section-label">RECENT</div>
        {CONVERSATIONS.map((c) => (
          <div key={c.id} className={`sidebar__item${c.active ? " sidebar__item--active" : ""}`}>
            <span>💬</span>
            <div className="sidebar__item-text">
              <div className="sidebar__item-title">{c.title}</div>
              <div className="sidebar__item-time">{c.time}</div>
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