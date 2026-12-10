import { Check, Clock3, Plus, SkipForward, Sun } from "lucide-react";
import { UI_TEXT } from "../config/settings";
import { formatTime } from "../services/doseService";

export default function TodayPage({ medicines, doses, onDoseAction, onAdd }) {
  const taken = doses.filter((dose) => dose.status === "taken").length;
  const next = doses.find((dose) => dose.status === "pending" && new Date(`${dose.date}T${dose.time}:00`) >= new Date());
  const findMedicine = (id) => medicines.find((medicine) => medicine.id === id);
  const sorted = [...doses].sort((a, b) => a.time.localeCompare(b.time));

  return (
    <>
      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="eyebrow">YOUR DAILY CHECK-IN</span>
          <h2>{UI_TEXT.greeting}</h2>
          <p>{UI_TEXT.subtitle}</p>
        </div>
        <div className="banner-art" aria-hidden="true">
          <div className="sun-disc"><Sun size={67} strokeWidth={1.1}/></div>
          <div className="pill-shape pill-a"/><div className="pill-shape pill-b"/>
          <span className="leaf leaf-a">✦</span><span className="leaf leaf-b">✧</span>
        </div>
        <div className="banner-sticker">you've got this <span>♡</span></div>
      </section>

      <div className="stats-grid">
        <article className="stat-card">
          <div className="stat-top"><span className="stat-icon lavender">✚</span><span className="stat-caption">IN YOUR PLAN</span></div>
          <strong className="stat-number">{medicines.length}</strong><span className="stat-foot">Active medicines</span>
        </article>
        <article className="stat-card">
          <div className="stat-top"><span className="stat-icon mint"><Check size={16}/></span><span className="stat-caption">COMPLETED TODAY</span></div>
          <strong className="stat-number">{taken}<span className="stat-total"> / {doses.length}</span></strong><span className="stat-foot">Doses marked taken</span>
        </article>
        <article className="stat-card">
          <div className="stat-top"><span className="stat-icon peach"><Clock3 size={16}/></span><span className="stat-caption">UP NEXT</span></div>
          <strong className="stat-number stat-next">{next ? formatTime(next.time) : "—"}</strong>
          <span className="stat-foot">{next ? findMedicine(next.medicationId)?.name || "Scheduled dose" : "No upcoming doses"}</span>
        </article>
      </div>

      <div className="section-heading">
        <div><span className="eyebrow muted">YOUR SCHEDULE</span><h2>Today's doses</h2></div>
        <span className="date-chip">{new Date().toLocaleDateString([], { month: "short", day: "numeric" })}</span>
      </div>

      <div className="dose-list">
        {sorted.length === 0 ? (
          <div className="empty-state">
            <div className="empty-illustration"><Sun size={27}/></div>
            <h3>Your day, your pace</h3>
            <p>Add a medicine to start building your daily schedule.</p>
            <button className="btn btn-primary" onClick={onAdd}><Plus size={15}/> Add your first medicine</button>
          </div>
        ) : sorted.map((dose) => {
          const medicine = findMedicine(dose.medicationId);
          if (!medicine) return null;
          return (
            <article className="dose-card" key={dose.id}>
              <div className="dose-time">{formatTime(dose.time)}</div>
              <div className="dose-info"><h3>{medicine.name}</h3><p>{medicine.dosage} · {medicine.frequency}</p></div>
              {dose.status === "pending" ? (
                <div className="dose-actions">
                  <button className="mini-btn taken-btn" onClick={() => onDoseAction(dose.id, "taken")}><Check size={13}/> Taken</button>
                  <button className="mini-btn skip-btn" onClick={() => onDoseAction(dose.id, "skipped")}><SkipForward size={13}/> Skip</button>
                </div>
              ) : <span className={`dose-status ${dose.status}`}>{dose.status === "taken" ? "✓ " : ""}{dose.status}</span>}
            </article>
          );
        })}
      </div>
    </>
  );
}
