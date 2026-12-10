import { useMemo, useState } from "react";
import { formatDate, formatTime } from "../services/doseService";

export default function HistoryPage({ medicines, doses }) {
  const [filter, setFilter] = useState("all");
  const list = useMemo(() => doses
    .filter((dose) => dose.status !== "pending" && (filter === "all" || dose.status === filter))
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`)), [doses, filter]);
  const medById = (id) => medicines.find((medicine) => medicine.id === id);

  return (
    <>
      <div className="section-heading page-section-heading">
        <div><span className="eyebrow muted">YOUR ROUTINE, OVER TIME</span><h2>Dose history</h2><p className="subtle">A simple record of doses you've taken, skipped, or missed.</p></div>
        <select className="filter-select" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter history">
          <option value="all">All activity</option><option value="taken">Taken</option><option value="skipped">Skipped</option><option value="missed">Missed</option>
        </select>
      </div>
      <div className="history-card">
        {list.length === 0 ? (
          <div className="empty-state compact"><div className="empty-illustration">◷</div><h3>Your history will appear here</h3><p>No {filter === "all" ? "recorded" : filter} doses to show yet.</p></div>
        ) : list.map((dose) => {
          const medicine = medById(dose.medicationId);
          if (!medicine) return null;
          return <div className="history-row" key={dose.id}>
            <div><div className="history-name">{medicine.name} <span>· {medicine.dosage}</span></div><div className="history-meta">{formatDate(dose.date)} at {formatTime(dose.time)}</div></div>
            <span className={`dose-status ${dose.status}`}>{dose.status}</span>
          </div>;
        })}
      </div>
    </>
  );
}
