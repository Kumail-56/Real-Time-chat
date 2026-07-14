import FriendRequest from "../models/FriendRequest.js";
import Conversation from "../models/Conversation.js";
import Notification from "../models/Notification.js";

export const sendRequest = async (req, res) => {
  const { toId } = req.body;
  const existing = await FriendRequest.findOne({
    $or: [
      { from: req.user._id, to: toId },
      { from: toId, to: req.user._id },
    ],
  });
  if (existing) return res.status(409).json({ message: "Request already exists" });
  const request = await FriendRequest.create({ from: req.user._id, to: toId });
  await Notification.create({
    user: toId,
    type: "friend_request",
    title: "New friend request",
    body: `${req.user.fullName} wants to connect`,
    actor: req.user._id,
  });
  req.io.to(`user:${toId}`).emit("notification:received");
  res.status(201).json(request);
};

export const acceptRequest = async (req, res) => {
  const request = await FriendRequest.findById(req.params.id);
  if (!request) return res.status(404).json({ message: "Not found" });
  request.status = "accepted";
  await request.save();

  const existing = await Conversation.findOne({
    type: "dm",
    members: { $all: [request.from, request.to], $size: 2 },
  });
  if (!existing) {
    await Conversation.create({
      type: "dm",
      members: [request.from, request.to],
    });
  }
  res.json(request);
};

export const rejectRequest = async (req, res) => {
  const request = await FriendRequest.findByIdAndUpdate(req.params.id, {
    status: "rejected",
  });
  res.json(request);
};

export const listFriends = async (req, res) => {
  const dms = await Conversation.find({
    type: "dm",
    members: req.user._id,
  }).populate("members", "fullName username avatarUrl status lastSeen");
  const friends = dms.flatMap((c) => c.members.filter((m) => m._id.toString() !== req.user._id.toString()));
  res.json(friends);
};

export const listRequests = async (req, res) => {
  const requests = await FriendRequest.find({
    to: req.user._id,
    status: "pending",
  }).populate("from", "fullName username avatarUrl");
  res.json(requests);
};

export const blockUser = async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    $addToSet: { blockedUsers: req.params.userId },
  });
  res.json({ message: "User blocked" });
};

export const unblockUser = async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    $pull: { blockedUsers: req.params.userId },
  });
  res.json({ message: "User unblocked" });
};
