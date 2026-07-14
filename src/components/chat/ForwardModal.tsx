import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { HiOutlineArrowCircleRight } from "react-icons/hi";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { api } from "../../lib/api";
import { Avatar, Modal } from "../ui";
import type { Conversation, Message } from "../../types";

export default function ForwardModal({
  message,
  onClose,
}: {
  message: Message | null;
  onClose: () => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string | null>(null);

  if (!message || !user) return null;

  const conversations = api.conversations.list(user._id).filter(
    (c) => c._id !== message.conversationId
  );

  const otherName = (c: Conversation) => {
    if (c.type === "group") return c.name || "Group";
    const otherId = c.memberIds.find((id) => id !== user._id);
    return api.users.me(otherId || "")?.fullName || "Unknown";
  };
  const otherAvatar = (c: Conversation) => {
    if (c.type === "group") return c.avatarUrl;
    const otherId = c.memberIds.find((id) => id !== user._id);
    return api.users.me(otherId || "")?.avatarUrl;
  };

  const forward = () => {
    if (!selected) return;
    api.messages.send({
      conversationId: selected,
      senderId: user._id,
      text: message.text,
      type: message.type,
      attachments: message.attachments,
      forwardedFrom: { userId: message.senderId, fullName: api.users.me(message.senderId)?.fullName || "Someone" },
    });
    toast("Message forwarded", "success");
    onClose();
    navigate(`/app/chat/${selected}`);
  };

  return (
    <Modal open={!!message} onClose={onClose} title="Forward message" size="sm">
      <div className="space-y-3">
        <p className="text-sm text-ink-500 dark:text-ink-400">
          Forward to:
        </p>
        <div className="max-h-64 space-y-1 overflow-y-auto">
          {conversations.map((c) => (
            <button
              key={c._id}
              onClick={() => setSelected(c._id)}
              className={`flex w-full items-center gap-3 rounded-lg p-2 text-left transition ${
                selected === c._id
                  ? "bg-brand-50 dark:bg-brand-500/10"
                  : "hover:bg-ink-100 dark:hover:bg-ink-800"
              }`}
            >
              <Avatar src={otherAvatar(c)} name={otherName(c)} size={36} />
              <span className="flex-1 text-sm font-medium text-ink-800 dark:text-ink-100">
                {otherName(c)}
              </span>
              {selected === c._id && (
                <span className="h-4 w-4 rounded-full bg-brand-500" />
              )}
            </button>
          ))}
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button onClick={forward} disabled={!selected} className="btn-primary">
            <HiOutlineArrowCircleRight /> Forward
          </button>
        </div>
      </div>
    </Modal>
  );
}
