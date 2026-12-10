import { supabase } from "../lib/supabase";

async function getUserId() {
  const { data, error } = await supabase.auth.getUser();

  if (error) throw error;
  if (!data.user) throw new Error("Please login first.");

  return data.user.id;
}

export const storage = {
  async getMedications() {
    const userId = await getUserId();

    const { data, error } = await supabase
      .from("medications")
      .select("*")
      .eq("user_id", userId);

    if (error) throw error;

    return data.map((m) => ({
      id: m.id,
      name: m.name,
      dosage: m.dosage,
      frequency: m.frequency,
      times: m.times || [],
      notes: m.notes || "",
      createdAt: m.created_at
    }));
  },

  async getDoses() {
    const userId = await getUserId();

    const { data, error } = await supabase
      .from("doses")
      .select("*")
      .eq("user_id", userId);

    if (error) throw error;

    return data.map((d) => ({
      id: d.id,
      medicationId: d.medication_id,
      date: d.date,
      time: String(d.time).slice(0, 5),
      status: d.status,
      actedAt: d.acted_at
    }));
  },

  async saveMedicine(medicine) {
    const userId = await getUserId();

    const { error } = await supabase
      .from("medications")
      .upsert({
        id: medicine.id,
        user_id: userId,
        name: medicine.name,
        dosage: medicine.dosage,
        frequency: medicine.frequency,
        times: medicine.times || [],
        notes: medicine.notes || ""
      });

    if (error) throw error;
  },

  async deleteMedicine(id) {
    const userId = await getUserId();

    const { error } = await supabase
      .from("medications")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) throw error;
  },

  async saveDoses(doses) {
    if (!doses.length) return;

    const userId = await getUserId();

    const rows = doses.map((d) => ({
      id: d.id,
      user_id: userId,
      medication_id: d.medicationId,
      date: d.date,
      time: d.time,
      status: d.status,
      acted_at: d.actedAt
    }));

    const { error } = await supabase
      .from("doses")
      .upsert(rows, { onConflict: "id" });

    if (error) throw error;
  },

  async deletePendingDoses(medicineId, today) {
    const userId = await getUserId();

    const { error } = await supabase
      .from("doses")
      .delete()
      .eq("user_id", userId)
      .eq("medication_id", medicineId)
      .eq("date", today)
      .eq("status", "pending");

    if (error) throw error;
  },

  async clearAll() {
    const userId = await getUserId();

    const { error: doseError } = await supabase
      .from("doses")
      .delete()
      .eq("user_id", userId);

    if (doseError) throw doseError;

    const { error: medicineError } = await supabase
      .from("medications")
      .delete()
      .eq("user_id", userId);

    if (medicineError) throw medicineError;
  }
};