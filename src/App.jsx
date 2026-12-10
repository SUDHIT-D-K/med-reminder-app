import { useCallback, useEffect, useMemo, useState } from "react";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import TodayPage from "./components/TodayPage";
import MedicinePage from "./components/MedicinePage";
import HistoryPage from "./components/HistoryPage";
import MedicineModal from "./components/MedicineModal";
import Toast from "./components/Toast";
import Auth from "./components/Auth";

import { UI_TEXT } from "./config/settings";
import { storage } from "./services/storage";
import { supabase } from "./lib/supabase";

import {
  buildTodayDoses,
  getLocalDateKey
} from "./services/doseService";

import {
  requestNotificationPermission,
  startReminderService
} from "./services/reminderService";

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [medicines, setMedicines] = useState([]);
  const [doses, setDoses] = useState([]);

  const [page, setPage] = useState("today");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [toast, setToast] = useState("");

  const [reminderEnabled, setReminderEnabled] = useState(
    () => "Notification" in window &&
      Notification.permission === "granted"
  );

  const notify = useCallback((message) => {
    setToast(message);
  }, []);

  // Authentication
  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) console.error(error);

      if (mounted) {
        setSession(data.session);
        setLoading(false);
      }
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Load data from Supabase
  useEffect(() => {
    if (!session) {
      setMedicines([]);
      setDoses([]);
      return;
    }

    let active = true;

    async function loadData() {
      try {
        setLoading(true);

        const [medicineData, doseData] = await Promise.all([
          storage.getMedications(),
          storage.getDoses()
        ]);

        if (active) {
          setMedicines(medicineData);
          setDoses(doseData);
        }
      } catch (error) {
        console.error(error);
        notify("Unable to load data: " + error.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [session, notify]);

  // Generate today's scheduled doses
  const refreshToday = useCallback(() => {
    if (!session) return;

    setDoses((current) => {
      const result = buildTodayDoses(medicines, current);

      if (result.changed) {
        storage.saveDoses(result.doses).catch((error) => {
          console.error(error);
          notify("Unable to save dose schedule.");
        });
      }

      return result.doses;
    });
  }, [medicines, session, notify]);

  useEffect(() => {
    if (session && !loading) refreshToday();
  }, [session, loading, refreshToday]);

  // Reminder service
  useEffect(() => {
    if (!session) return;

    const stop = startReminderService({
      getDoses: () => doses,
      getMedication: (id) =>
        medicines.find((medicine) => medicine.id === id),
      onFallback: notify
    });

    return stop;
  }, [doses, medicines, notify, session]);

  useEffect(() => {
    if (!session) return;

    const interval = window.setInterval(refreshToday, 15000);
    const onFocus = () => refreshToday();

    window.addEventListener("focus", onFocus);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [refreshToday, session]);

  const today = getLocalDateKey();

  const todayDoses = useMemo(
    () => doses.filter((dose) => dose.date === today),
    [doses, today]
  );

  // Add or edit medicine
  const saveMedicine = async (data) => {
    try {
      const medicine = data.id
        ? { ...data }
        : {
            ...data,
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString()
          };

      await storage.saveMedicine(medicine);

      if (data.id) {
        await storage.deletePendingDoses(data.id, today);

        setMedicines((old) =>
          old.map((item) =>
            item.id === data.id ? medicine : item
          )
        );

        setDoses((old) =>
          old.filter(
            (dose) =>
              dose.medicationId !== data.id ||
              dose.date < today ||
              dose.status !== "pending"
          )
        );

        notify("Medicine details updated.");
      } else {
        setMedicines((old) => [...old, medicine]);
        notify("Medicine added successfully!");
      }

      setModalOpen(false);
      setEditingMedicine(null);
    } catch (error) {
      console.error(error);
      notify("Unable to save medicine: " + error.message);
    }
  };

  const editMedicine = (medicine) => {
    setEditingMedicine(medicine);
    setModalOpen(true);
  };

  const addMedicine = () => {
    setEditingMedicine(null);
    setModalOpen(true);
  };

  // Delete medicine
  const deleteMedicine = async (id) => {
    const medicine = medicines.find((item) => item.id === id);

    if (
      !medicine ||
      !window.confirm(
        `Delete ${medicine.name} and its dose history? This cannot be undone.`
      )
    ) return;

    try {
      await storage.deleteMedicine(id);

      setMedicines((old) =>
        old.filter((item) => item.id !== id)
      );

      setDoses((old) =>
        old.filter((dose) => dose.medicationId !== id)
      );

      notify("Medicine deleted.");
    } catch (error) {
      console.error(error);
      notify("Unable to delete medicine: " + error.message);
    }
  };

  // Mark dose as taken or skipped
  const doseAction = async (id, status) => {
    const updated = doses.map((dose) =>
      dose.id === id
        ? {
            ...dose,
            status,
            actedAt: new Date().toISOString()
          }
        : dose
    );

    try {
      await storage.saveDoses(updated);
      setDoses(updated);

      notify(
        status === "taken"
          ? "Lovely! Dose marked as taken."
          : "Dose marked as skipped."
      );
    } catch (error) {
      console.error(error);
      notify("Unable to update dose: " + error.message);
    }
  };

  // Enable browser notifications
  const enableNotifications = async () => {
    const permission = await requestNotificationPermission();

    if (permission === "granted") {
      setReminderEnabled(true);
      notify("Browser notifications are enabled.");
    } else if (permission === "unsupported") {
      notify("Browser notifications are not supported.");
    } else {
      setReminderEnabled(false);
      notify("Notifications are blocked.");
    }
  };

  // Clear database data
  const clearData = async () => {
    if (
      !window.confirm(
        "Clear all medicines and dose history? This cannot be undone."
      )
    ) return;

    try {
      await storage.clearAll();
      setMedicines([]);
      setDoses([]);
      notify("All data cleared.");
    } catch (error) {
      console.error(error);
      notify("Unable to clear data: " + error.message);
    }
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) notify(error.message);
  };

  if (loading) {
    return <div style={{ padding: 40 }}>Loading MediMate...</div>;
  }

  if (!session) {
    return <Auth />;
  }

  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        setPage={setPage}
        onClear={clearData}
      />

      <main className="main-content">
        <div style={{ display: "flex", justifyContent: "flex-end", padding: "10px 20px" }}>
          <button onClick={logout}>Logout</button>
        </div>

        <Topbar
          page={page}
          onAdd={addMedicine}
          onEnableNotifications={enableNotifications}
        />

        <section className={`page ${page === "today" ? "active" : ""}`}>
          <TodayPage
            medicines={medicines}
            doses={todayDoses}
            onDoseAction={doseAction}
            onAdd={addMedicine}
          />
        </section>

        <section className={`page ${page === "medicines" ? "active" : ""}`}>
          <MedicinePage
            medicines={medicines}
            onAdd={addMedicine}
            onEdit={editMedicine}
            onDelete={deleteMedicine}
          />
        </section>

        <section className={`page ${page === "history" ? "active" : ""}`}>
          <HistoryPage
            medicines={medicines}
            doses={doses}
          />
        </section>

        <footer className="app-footer">
          ✧ {UI_TEXT.medicalNote}
        </footer>
      </main>

      <MedicineModal
        open={modalOpen}
        medicine={editingMedicine}
        onClose={() => {
          setModalOpen(false);
          setEditingMedicine(null);
        }}
        onSave={saveMedicine}
      />

      <Toast
        message={toast}
        onClose={() => setToast("")}
      />
    </div>
  );
}