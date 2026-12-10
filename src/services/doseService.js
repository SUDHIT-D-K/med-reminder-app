const GRACE_MINUTES = 15; // Keeps dose "pending" for 15 mins so alarm can ring

const localDateKey = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export function getDoseKey(medicationId, date, time) {
  return `${medicationId}__${date}__${time}`;
}

export function buildTodayDoses(medications, existingDoses, now = new Date()) {
  const today = localDateKey(now);
  const next = [...existingDoses];
  const byKey = new Map(next.map((dose) => [dose.id, dose]));
  let changed = false;

  medications.forEach((medicine) => {
    (medicine.times || []).forEach((time) => {
      const id = getDoseKey(medicine.id, today, time);
      const [hours, minutes] = time.split(":").map(Number);
      const scheduled = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);
      const missedCutoff = new Date(scheduled.getTime() + GRACE_MINUTES * 60 * 1000);

      if (!byKey.has(id)) {
        const status = missedCutoff < now ? "missed" : "pending";
        const dose = {
          id,
          medicationId: medicine.id,
          date: today,
          time,
          status,
          actedAt: status === "missed" ? now.toISOString() : null
        };
        next.push(dose);
        byKey.set(id, dose);
        changed = true;
      } else {
        const dose = byKey.get(id);
        if (dose.status === "pending" && missedCutoff < now) {
          dose.status = "missed";
          dose.actedAt = now.toISOString();
          changed = true;
        }
      }
    });
  });

  return { doses: next, changed };
}

export function formatTime(time) {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function formatDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString([], {
    weekday: "short", month: "short", day: "numeric", year: "numeric"
  });
}

export function getLocalDateKey(date = new Date()) {
  return localDateKey(date);
}