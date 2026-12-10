import { Clock3, Pencil, Plus, Trash2 } from "lucide-react";
import { formatTime } from "../services/doseService";

export default function MedicinePage({ medicines, onAdd, onEdit, onDelete }) {
  return (
    <>
      <div className="section-heading page-section-heading">
        <div><span className="eyebrow muted">YOUR PERSONAL LIST</span><h2>My medicines</h2><p className="subtle">Keep your medication details and schedule in one place.</p></div>
        <button className="btn btn-primary" onClick={onAdd}><Plus size={15}/> Add medicine</button>
      </div>
      <div className="medicine-grid">
        {medicines.length === 0 ? (
          <div className="empty-state full-span"><div className="empty-illustration">✚</div><h3>Your medicine list is waiting</h3><p>Add the medicines and times from your care plan.</p><button className="btn btn-primary" onClick={onAdd}><Plus size={15}/> Add medicine</button></div>
        ) : medicines.map((medicine) => (
          <article className="medicine-card" key={medicine.id}>
            <div className="medicine-card-top"><div className="medicine-symbol">✚</div><span className="active-pill">ACTIVE</span></div>
            <h3>{medicine.name}</h3><p>{medicine.dosage} · {medicine.frequency}</p>
            <div className="medicine-times">{medicine.times.map((time) => <span key={time}><Clock3 size={11}/>{formatTime(time)}</span>)}</div>
            {medicine.notes && <div className="medicine-notes">{medicine.notes}</div>}
            <div className="card-actions">
              <button onClick={() => onEdit(medicine)}><Pencil size={13}/> Edit</button>
              <button className="delete-btn" onClick={() => onDelete(medicine.id)}><Trash2 size={13}/> Delete</button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
