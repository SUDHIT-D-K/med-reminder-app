import { useEffect, useState } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import { DEFAULT_REMINDER_TIME } from "../config/settings";

const frequencies = ["Once daily", "Twice daily", "Three times daily", "Four times daily", "Custom"];

export default function MedicineModal({ open, medicine, onClose, onSave }) {
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState("Once daily");
  const [times, setTimes] = useState([DEFAULT_REMINDER_TIME]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setName(medicine?.name || "");
    setDosage(medicine?.dosage || "");
    setFrequency(medicine?.frequency || "Once daily");
    setTimes(medicine?.times?.length ? [...medicine.times] : [DEFAULT_REMINDER_TIME]);
    setNotes(medicine?.notes || "");
    setError("");
  }, [open, medicine]);

  if (!open) return null;

  const changeFrequency = (value) => {
    setFrequency(value);
    const count = { "Once daily": 1, "Twice daily": 2, "Three times daily": 3, "Four times daily": 4 }[value];
    if (count) {
      const suggested = ["08:00", "14:00", "18:00", "21:00"];
      setTimes(suggested.slice(0, count));
    }
  };

  const submit = (event) => {
    event.preventDefault();
    const cleanTimes = [...new Set(times.filter(Boolean))].sort();
    if (!name.trim() || !dosage.trim()) { setError("Please enter the medicine name and dosage."); return; }
    if (!cleanTimes.length) { setError("Please add at least one reminder time."); return; }
    if (cleanTimes.length !== times.filter(Boolean).length) { setError("Please choose different times for each reminder."); return; }
    onSave({ id: medicine?.id, name: name.trim(), dosage: dosage.trim(), frequency, times: cleanTimes, notes: notes.trim() });
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header"><div><span className="eyebrow muted">MEDICATION DETAILS</span><h2 id="modal-title">{medicine ? "Edit medicine" : "Add a medicine"}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={18}/></button></div>
        <form onSubmit={submit}>
          <label htmlFor="med-name">Medicine name</label><input id="med-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Medicine name" maxLength={100} required/>
          <div className="form-row">
            <div><label htmlFor="med-dosage">Dosage</label><input id="med-dosage" value={dosage} onChange={(e) => setDosage(e.target.value)} placeholder="e.g. 1 tablet" required/></div>
            <div><label htmlFor="med-frequency">Frequency</label><select id="med-frequency" value={frequency} onChange={(e) => changeFrequency(e.target.value)}>{frequencies.map((item) => <option key={item}>{item}</option>)}</select></div>
          </div>
          <label>Reminder times</label>
          <div className="time-inputs">
            {times.map((time, index) => <div className="time-row" key={index}>
              <input aria-label={`Reminder time ${index + 1}`} type="time" value={time} onChange={(e) => setTimes((old) => old.map((t, i) => i === index ? e.target.value : t))}/>
              {times.length > 1 && <button type="button" className="remove-time" onClick={() => setTimes((old) => old.filter((_, i) => i !== index))} aria-label="Remove time"><Trash2 size={14}/></button>}
            </div>)}
            <button type="button" className="add-time" onClick={() => setTimes((old) => [...old, "12:00"])}><Plus size={13}/> Add another time</button>
          </div>
          <p className="field-help">Choose the times that match the schedule prescribed by your healthcare professional.</p>
          <label htmlFor="med-notes">Notes <span className="optional">(optional)</span></label><textarea id="med-notes" rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any personal notes…"/>
          {error && <p className="form-error">{error}</p>}
          <div className="modal-actions"><button type="button" className="btn btn-soft" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-primary">Save medicine <span>→</span></button></div>
        </form>
      </section>
    </div>
  );
}
