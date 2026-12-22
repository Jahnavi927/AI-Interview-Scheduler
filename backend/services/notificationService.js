const notificationRepository = require("../repositories/notificationRepository");

// Non-blocking notification emitter so missing migration or transient issues never break core flows
const notifyUser = async ({ user_id, type, title, message, link = null, entity_id = null }) => {
  if (!user_id || !title || !message) return null;
  try {
    return await notificationRepository.createNotification({
      user_id,
      type: type || "general",
      title,
      message,
      link,
      entity_id,
      is_read: false,
    });
  } catch (error) {
    console.warn("Notification skipped:", error.message);
    return null;
  }
};

const getMyNotifications = async (userId) => {
  const { rows, migrationRequired } = await notificationRepository.getNotificationsByUser(userId);
  const unreadCount = rows.filter((n) => !n.is_read).length;
  return {
    notifications: rows,
    unreadCount,
    migrationRequired,
  };
};

const markRead = async (notificationId, userId) => {
  return await notificationRepository.markAsRead(notificationId, userId);
};

const markAllRead = async (userId) => {
  return await notificationRepository.markAllAsRead(userId);
};

module.exports = {
  notifyUser,
  getMyNotifications,
  markRead,
  markAllRead,
};
