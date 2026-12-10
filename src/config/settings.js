// Change the app's common settings here.
export const APP_NAME = "MediMate";

// Reminder checks run every 15 seconds while the app is open.
export const REMINDER_CHECK_INTERVAL_MS = 15_000;

// Starter list is empty so the app never invents a patient's medication.
// Add your own demo entries here if you want sample data while developing.
export const DEFAULT_MEDICATIONS = [];

// The first time shown when adding a new medication.
export const DEFAULT_REMINDER_TIME = "08:00";

// UI text used in the main dashboard.
export const UI_TEXT = {
  greeting: "Take today at your own pace.",
  subtitle: "A little progress is still progress. You've got this.",
  medicalNote: "MediMate is a tracking and reminder tool. It supports your routine but does not replace professional medical advice."
};
