import { CalendarDays, ClipboardList, History, Heart, LogOut } from "lucide-react";

const items = [
  { id: "today", label: "Today", Icon: CalendarDays },
  { id: "medicines", label: "My medicines", Icon: ClipboardList },
  { id: "history", label: "Dose history", Icon: History }
];

export default function Sidebar({ page, setPage, onClear }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#" onClick={(e) => e.preventDefault()}>
        <span className="brand-mark">✳</span><span>MediMate</span>
      </a>
      <div className="side-label">MENU</div>
      <nav className="side-nav">
        {items.map(({ id, label, Icon }) => (
          <button key={id} className={`nav-item ${page === id ? "active" : ""}`} onClick={() => setPage(id)}>
            <Icon size={18} strokeWidth={1.9} />{label}
          </button>
        ))}
      </nav>
      <div className="sidebar-tip">
        <div className="tip-icon"><Heart size={18} /></div>
        <strong>A gentle reminder</strong>
        <p>Consistency is built one small moment at a time.</p>
      </div>
      <div className="sidebar-bottom">
        <div className="local-badge"><span /> Saved on this device</div>
        <button className="clear-data" onClick={onClear}><LogOut size={14}/> Clear local data</button>
      </div>
    </aside>
  );
}
