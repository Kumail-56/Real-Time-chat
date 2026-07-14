import Notification from "../models/Notification.js";

export const list = async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id })
    .populate("actor", "fullName username avatarUrl")
    .sort({ createdAt: -1 });
  res.json(notifications);
};

export const unreadCount = async (req, res) => {
  const count = await Notification.countDocuments({ user: req.user._id, read: false });
  res.json({ count });
};

export const markAllRead = async (req, res) => {
  await Notification.updateMany({ user: req.user._id }, { read: true });
  res.json({ message: "All marked read" });
};
