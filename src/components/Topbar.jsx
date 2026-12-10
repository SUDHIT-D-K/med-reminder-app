import { Bell, Plus } from "lucide-react";

export default function Topbar({ page, onAdd, onEnableNotifications }) {
  const now = new Date();
  const greeting = now.getHours() < 12 ? "Good morning" : now.getHours() < 17 ? "Good afternoon" : "Good evening";
  const date = now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  const headings = { today: greeting, medicines: "Your medicine cabinet", history: "Your dose history" };
  return (
    <header className="topbar">
      <div>
        <div className="date-line">{date}</div>
        <h1>{headings[page]} <span className="wave">✦</span></h1>
      </div>
      <div className="top-actions">
        <button className="btn btn-soft" onClick={onEnableNotifications}><Bell size={15}/> Enable reminders</button>
        <button className="btn btn-primary" onClick={onAdd}><Plus size={16}/> Add medicine</button>
      </div>
    </header>
  );
}
