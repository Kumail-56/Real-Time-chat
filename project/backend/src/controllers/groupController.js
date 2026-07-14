import Conversation from "../models/Conversation.js";

export const createGroup = async (req, res) => {
  const { name, description, memberIds } = req.body;
  const conversation = await Conversation.create({
    type: "group",
    name,
    description,
    members: [req.user._id, ...(memberIds || [])],
    owner: req.user._id,
    admins: [req.user._id],
  });
  res.status(201).json(conversation);
};

export const renameGroup = async (req, res) => {
  const { name, description } = req.body;
  const conversation = await Conversation.findByIdAndUpdate(
    req.params.id,
    { name, description },
    { new: true }
  );
  res.json(conversation);
};

export const addMembers = async (req, res) => {
  const { memberIds } = req.body;
  const conversation = await Conversation.findByIdAndUpdate(
    req.params.id,
    { $addToSet: { members: { $each: memberIds } } },
    { new: true }
  );
  res.json(conversation);
};

export const removeMember = async (req, res) => {
  const conversation = await Conversation.findByIdAndUpdate(
    req.params.id,
    { $pull: { members: req.params.userId, admins: req.params.userId } },
    { new: true }
  );
  res.json(conversation);
};
