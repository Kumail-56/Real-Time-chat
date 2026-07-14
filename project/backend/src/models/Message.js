import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["image", "file"], required: true },
    name: String,
    mime: String,
    size: Number,
    url: String,
    thumbnailUrl: String,
  },
  { _id: true }
);

const messageSchema = new mongoose.Schema(
  {
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["text", "image", "file"], default: "text" },
    text: { type: String, default: "" },
    attachments: [attachmentSchema],
    replyTo: { type: mongoose.Schema.Types.ObjectId, ref: "Message", default: null },
    editedAt: { type: Date, default: null },
    deleted: { type: Boolean, default: false },
    pinned: { type: Boolean, default: false },
    starredBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    mentions: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    forwardedFrom: {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      fullName: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Message", messageSchema);
