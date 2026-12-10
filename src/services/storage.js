import { DEFAULT_MEDICATIONS } from "../config/settings";

const MEDICATIONS_KEY = "medimate.medications.v1";
const DOSES_KEY = "medimate.doses.v1";

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export const storage = {
  getMedications() {
    const saved = read(MEDICATIONS_KEY, null);
    if (saved === null) {
      write(MEDICATIONS_KEY, DEFAULT_MEDICATIONS);
      return DEFAULT_MEDICATIONS;
    }
    return saved;
  },
  saveMedications(items) {
    write(MEDICATIONS_KEY, items);
  },
  getDoses() {
    return read(DOSES_KEY, []);
  },
  saveDoses(items) {
    write(DOSES_KEY, items);
  },
  clearAll() {
    localStorage.removeItem(MEDICATIONS_KEY);
    localStorage.removeItem(DOSES_KEY);
  }
};
