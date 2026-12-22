const supabase = require("../config/supabase");

const isMissingTableError = (error) => {
  const code = error?.code || "";
  const msg = String(error?.message || "");
  return code === "PGRST205" || code === "42P01" || msg.includes("does not exist") || msg.includes("schema cache");
};

const createNotification = async (payload) => {
  const { data, error } = await supabase
    .from("notifications")
    .insert([payload])
    .select()
    .single();

  if (error) {
    if (isMissingTableError(error)) {
      return { skipped: true, migrationRequired: true };
    }
    throw error;
  }
  return data;
};

const getNotificationsByUser = async (userId, limit = 50) => {
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    if (isMissingTableError(error)) {
      return { rows: [], migrationRequired: true };
    }
    throw error;
  }
  return { rows: data || [], migrationRequired: false };
};

const markAsRead = async (notificationId, userId) => {
  const { data, error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", notificationId)
    .eq("user_id", userId)
    .select()
    .maybeSingle();

  if (error) {
    if (isMissingTableError(error)) return null;
    throw error;
  }
  return data;
};

const markAllAsRead = async (userId) => {
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", userId)
    .eq("is_read", false);

  if (error) {
    if (isMissingTableError(error)) return false;
    throw error;
  }
  return true;
};

module.exports = {
  isMissingTableError,
  createNotification,
  getNotificationsByUser,
  markAsRead,
  markAllAsRead,
};
