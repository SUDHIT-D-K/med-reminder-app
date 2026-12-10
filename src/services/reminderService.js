import { REMINDER_CHECK_INTERVAL_MS } from "../config/settings";
import { formatTime, getLocalDateKey } from "./doseService";

let sharedAudioCtx = null;

// Unlock audio on the user's first click anywhere on the page
function unlockAudio() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioContextClass();
    }
    if (sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume();
    }
  } catch {
    // Ignore if blocked before interaction
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", unlockAudio, { passive: true });
  window.addEventListener("keydown", unlockAudio, { passive: true });
}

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

        const title = "MediMate Reminder";
        const body = `Time for ${medicine.name} · ${medicine.dosage}`;

        // Always show the on-screen Toast banner so the user sees it immediately
        onFallback(`${body} (${formatTime(dose.time)})`);

        // Also send a browser desktop notification if permitted
        if ("Notification" in window && Notification.permission === "granted") {
          try {
            new Notification(title, { body, tag: dose.id });
          } catch {
            // Desktop notification failed; Toast banner is already shown
          }
        }

        playReminderTone();
      });
  };

  tick();
  const timer = window.setInterval(tick, REMINDER_CHECK_INTERVAL_MS);
  return () => window.clearInterval(timer);
}

export async function requestNotificationPermission() {
  unlockAudio();
  if (!("Notification" in window)) return "unsupported";
  return Notification.requestPermission();
}

export function playReminderTone() {
  try {
    unlockAudio();
    if (!sharedAudioCtx) return;

    // Play a clear 3-beep medical chime at audible volume
    const beeps = [0, 0.35, 0.7];
    beeps.forEach((delay) => {
      const oscillator = sharedAudioCtx.createOscillator();
      const gain = sharedAudioCtx.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(880, sharedAudioCtx.currentTime + delay);

      gain.gain.setValueAtTime(0.4, sharedAudioCtx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, sharedAudioCtx.currentTime + delay + 0.25);

      oscillator.connect(gain);
      gain.connect(sharedAudioCtx.destination);

      oscillator.start(sharedAudioCtx.currentTime + delay);
      oscillator.stop(sharedAudioCtx.currentTime + delay + 0.25);
    });
  } catch (err) {
    console.warn("Audio alert blocked until page interaction:", err);
  }
}