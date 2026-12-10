import { useCallback, useEffect, useMemo, useState } from "react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import TodayPage from "./components/TodayPage";
import MedicinePage from "./components/MedicinePage";
import HistoryPage from "./components/HistoryPage";
import MedicineModal from "./components/MedicineModal";
import Toast from "./components/Toast";
import { UI_TEXT } from "./config/settings";
import { storage } from "./services/storage";
import { buildTodayDoses, getLocalDateKey } from "./services/doseService";
import { requestNotificationPermission, startReminderService } from "./services/reminderService";

export default function App() {
  const [medicines, setMedicines] = useState(() => storage.getMedications());
  const [doses, setDoses] = useState(() => storage.getDoses());
  const [page, setPage] = useState("today");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [toast, setToast] = useState("");
  const [reminderEnabled, setReminderEnabled] = useState(() => "Notification" in window && Notification.permission === "granted");

  const notify = useCallback((message) => setToast(message), []);

  const refreshToday = useCallback(() => {
    setDoses((current) => {
      const result = buildTodayDoses(medicines, current);
      if (result.changed) storage.saveDoses(result.doses);
      return result.doses;
    });
  }, [medicines]);

  useEffect(() => { storage.saveMedications(medicines); }, [medicines]);
  useEffect(() => { storage.saveDoses(doses); }, [doses]);
  useEffect(() => { refreshToday(); }, [refreshToday]);

  useEffect(() => {
    const stop = startReminderService({
      getDoses: () => doses,
      getMedication: (id) => medicines.find((medicine) => medicine.id === id),
      onFallback: notify
    });
    return stop;
  }, [doses, medicines, notify]);

  useEffect(() => {
    const interval = window.setInterval(refreshToday, 15_000);
    const onFocus = () => refreshToday();
    window.addEventListener("focus", onFocus);
    return () => { window.clearInterval(interval); window.removeEventListener("focus", onFocus); };
  }, [refreshToday]);

  const today = getLocalDateKey();
  const todayDoses = useMemo(() => doses.filter((dose) => dose.date === today), [doses, today]);

  const saveMedicine = (data) => {
    if (data.id) {
      setMedicines((old) => old.map((item) => item.id === data.id ? { ...item, ...data } : item));
      // Remove future pending schedule rows for the edited medicine; new times are regenerated.
      setDoses((old) => old.filter((dose) => dose.medicationId !== data.id || dose.date < today || dose.status !== "pending"));
      notify("Medicine details updated.");
    } else {
      const id = crypto.randomUUID();
      setMedicines((old) => [...old, { ...data, id, createdAt: new Date().toISOString() }]);
      notify("Medicine added to your plan.");
    }
    setModalOpen(false);
    setEditingMedicine(null);
  };

  const editMedicine = (medicine) => { setEditingMedicine(medicine); setModalOpen(true); };
  const addMedicine = () => { setEditingMedicine(null); setModalOpen(true); };

  const deleteMedicine = (id) => {
    const medicine = medicines.find((item) => item.id === id);
    if (!medicine || !window.confirm(`Delete ${medicine.name} and its dose history? This cannot be undone.`)) return;
    setMedicines((old) => old.filter((item) => item.id !== id));
    setDoses((old) => old.filter((dose) => dose.medicationId !== id));
    notify("Medicine deleted.");
  };

  const doseAction = (id, status) => {
    setDoses((old) => old.map((dose) => dose.id === id ? { ...dose, status, actedAt: new Date().toISOString() } : dose));
    notify(status === "taken" ? "Lovely! Dose marked as taken." : "Dose marked as skipped.");
  };

  const enableNotifications = async () => {
    const permission = await requestNotificationPermission();
    if (permission === "granted") {
      setReminderEnabled(true);
      notify("Browser notifications are enabled.");
    } else if (permission === "unsupported") {
      notify("This browser does not support notifications. On-page reminders will still appear.");
    } else {
      setReminderEnabled(false);
      notify("Notifications are blocked. On-page reminders will appear while the app is open.");
    }
  };

  const clearData = () => {
    if (!window.confirm("Clear all medicines and dose history saved on this device?")) return;
    storage.clearAll();
    setMedicines([]);
    setDoses([]);
    notify("Local data cleared.");
  };

  return (
    <div className="app-shell">
      <Sidebar page={page} setPage={setPage} onClear={clearData}/>
      <main className="main-content">
        <Topbar page={page} onAdd={addMedicine} onEnableNotifications={enableNotifications}/>
        <section className={`page ${page === "today" ? "active" : ""}`}>
          <TodayPage medicines={medicines} doses={todayDoses} onDoseAction={doseAction} onAdd={addMedicine}/>
        </section>
        <section className={`page ${page === "medicines" ? "active" : ""}`}>
          <MedicinePage medicines={medicines} onAdd={addMedicine} onEdit={editMedicine} onDelete={deleteMedicine}/>
        </section>
        <section className={`page ${page === "history" ? "active" : ""}`}>
          <HistoryPage medicines={medicines} doses={doses}/>
        </section>
        <footer className="app-footer">✧ {UI_TEXT.medicalNote}</footer>
      </main>
      <MedicineModal open={modalOpen} medicine={editingMedicine} onClose={() => {setModalOpen(false);setEditingMedicine(null);}} onSave={saveMedicine}/>
      <Toast message={toast} onClose={() => setToast("")}/>
    </div>
  );
}
