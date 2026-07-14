import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

export const listConversations = async (req, res) => {
  const conversations = await Conversation.find({ members: req.user._id })
    .populate("members", "fullName username avatarUrl status lastSeen")
    .populate("lastMessage")
    .sort({ updatedAt: -1 });
  res.json(conversations);
};

export const getMessages = async (req, res) => {
  const messages = await Message.find({ conversation: req.params.id })
    .sort("createdAt")
    .populate("sender", "fullName username avatarUrl");
  res.json(messages);
};

export const sendMessage = async (req, res) => {
  const { text, type, attachments, replyTo, mentions } = req.body;
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation) return res.status(404).json({ message: "Conversation not found" });
  if (!conversation.members.includes(req.user._id))
    return res.status(403).json({ message: "Not a member" });

  const message = await Message.create({
    conversation: conversation._id,
    sender: req.user._id,
    text,
    type: type || "text",
    attachments: attachments || [],
    replyTo: replyTo || null,
    mentions: mentions || [],
    readBy: [req.user._id],
  });

  conversation.lastMessage = message._id;
  conversation.updatedAt = new Date();
  await conversation.save();

  req.io.to(`conversation:${conversation._id}`).emit("message:received", message);
  res.status(201).json(message);
};

export const editMessage = async (req, res) => {
  const message = await Message.findById(req.params.id);
  if (!message) return res.status(404).json({ message: "Not found" });
  if (message.sender.toString() !== req.user._id.toString())
    return res.status(403).json({ message: "Not authorized" });
  message.text = req.body.text;
  message.editedAt = new Date();
  await message.save();
  req.io.to(`conversation:${message.conversation}`).emit("message:updated", message);
  res.json(message);
};

export const deleteMessage = async (req, res) => {
  const message = await Message.findById(req.params.id);
  if (!message) return res.status(404).json({ message: "Not found" });
  if (message.sender.toString() !== req.user._id.toString())
    return res.status(403).json({ message: "Not authorized" });
  message.deleted = true;
  message.text = "";
  message.attachments = [];
  await message.save();
  req.io.to(`conversation:${message.conversation}`).emit("message:deleted", {
    messageId: message._id,
    conversationId: message.conversation,
  });
  res.json({ message: "Deleted" });
};

export const togglePin = async (req, res) => {
  const message = await Message.findById(req.params.id);
  if (!message) return res.status(404).json({ message: "Not found" });
  message.pinned = !message.pinned;
  await message.save();
  res.json(message);
};

export const toggleStar = async (req, res) => {
  const message = await Message.findById(req.params.id);
  if (!message) return res.status(404).json({ message: "Not found" });
  const idx = message.starredBy.findIndex((id) => id.toString() === req.user._id.toString());
  if (idx >= 0) message.starredBy.splice(idx, 1);
  else message.starredBy.push(req.user._id);
  await message.save();
  res.json(message);
};

export const markRead = async (req, res) => {
  await Message.updateMany(
    { conversation: req.params.id, readBy: { $ne: req.user._id } },
    { $addToSet: { readBy: req.user._id } }
  );
  req.io.to(`conversation:${req.params.id}`).emit("message:read", {
    conversationId: req.params.id,
    userId: req.user._id,
  });
  res.json({ message: "Marked read" });
};

export const searchMessages = async (req, res) => {
  const q = req.query.q || "";
  const messages = await Message.find({
    text: new RegExp(q, "i"),
    deleted: false,
  }).limit(50);
  res.json(messages);
};
