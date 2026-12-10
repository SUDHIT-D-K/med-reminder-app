import { REMINDER_CHECK_INTERVAL_MS } from "../config/settings";
import { formatTime, getLocalDateKey } from "./doseService";

// Reminders work while this browser tab is open. A closed/suspended browser
// cannot guarantee alarms without a separately deployed push service.
export function startReminderService({ getDoses, getMedication, onFallback }) {
  const alreadyNotified = new Set();

  const tick = () => {
    const now = new Date();
    const today = getLocalDateKey(now);
    const currentMinute = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    getDoses()
      .filter((dose) => dose.date === today && dose.time === currentMinute && dose.status === "pending")
      .forEach((dose) => {
        if (alreadyNotified.has(dose.id)) return;
        alreadyNotified.add(dose.id);

        const medicine = getMedication(dose.medicationId);
        if (!medicine) return;

        const title = "MediMate reminder";
        const body = `Time for ${medicine.name} · ${medicine.dosage}`;

        if ("Notification" in window && Notification.permission === "granted") {
          try {
            new Notification(title, { body, tag: dose.id });
          } catch {
            onFallback(`${body} (${formatTime(dose.time)})`);
          }
        } else {
          onFallback(`${body} (${formatTime(dose.time)})`);
        }
        playReminderTone();
      });
  };

  tick();
  const timer = window.setInterval(tick, REMINDER_CHECK_INTERVAL_MS);
  return () => window.clearInterval(timer);
}

export async function requestNotificationPermission() {
  if (!("Notification" in window)) return "unsupported";
  return Notification.requestPermission();
}

function playReminderTone() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = 660;
    gain.gain.value = 0.045;
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.22);
    oscillator.onended = () => context.close();
  } catch {
    // Audio may be blocked until the user interacts with the page.
  }
}
