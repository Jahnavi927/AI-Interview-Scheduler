const notificationService = require("../services/notificationService");

const getMyNotifications = async (req, res) => {
  try {
    const data = await notificationService.getMyNotifications(req.user.id);
    return res.status(200).json({
      success: true,
      data: data.notifications,
      unreadCount: data.unreadCount,
      migrationRequired: data.migrationRequired,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const markRead = async (req, res) => {
  try {
    const updated = await notificationService.markRead(req.params.id, req.user.id);
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

const markAllRead = async (req, res) => {
  try {
    await notificationService.markAllRead(req.user.id);
    return res.status(200).json({ success: true, message: "All notifications marked as read." });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getMyNotifications,
  markRead,
  markAllRead,
};
