import { useState } from "react";
import {
  HiOutlinePencil,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlineUserRemove,
  HiOutlineUsers,
} from "react-icons/hi";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { api } from "../../lib/api";
import { Avatar, Modal } from "../ui";
import type { Conversation } from "../../types";

export default function GroupInfoModal({
  open,
  onClose,
  conversation,
  onUpdate,
}: {
  open: boolean;
  onClose: () => void;
  conversation: Conversation;
  onUpdate: () => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(conversation.name || "");
  const [description, setDescription] = useState(conversation.description || "");
  const [showAdd, setShowAdd] = useState(false);
  const [query, setQuery] = useState("");

  const isAdmin = conversation.adminIds?.includes(user?._id || "") || conversation.ownerId === user?._id;
  const members = conversation.memberIds
    .map((id) => api.users.me(id))
    .filter(Boolean);

  const saveRename = () => {
    if (!name.trim()) return;
    api.conversations.rename(conversation._id, name.trim(), description.trim());
    setEditing(false);
    onUpdate();
    toast("Group updated", "success");
  };

  const removeMember = (id: string) => {
    api.conversations.removeMember(conversation._id, id);
    onUpdate();
    toast("Member removed", "success");
  };

  const results = api.users.search(query, user?._id).filter(
    (u) => !conversation.memberIds.includes(u._id)
  );

  const addMember = (id: string) => {
    api.conversations.addMembers(conversation._id, [id]);
    onUpdate();
    setShowAdd(false);
    setQuery("");
    toast("Member added", "success");
  };

  return (
    <Modal open={open} onClose={onClose} title="Group info" size="md">
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Avatar src={conversation.avatarUrl} name={conversation.name || ""} size={64} />
          <div className="flex-1">
            {editing ? (
              <>
                <input value={name} onChange={(e) => setName(e.target.value)} className="input mb-2" placeholder="Group name" />
                <input value={description} onChange={(e) => setDescription(e.target.value)} className="input" placeholder="Description" />
              </>
            ) : (
              <>
                <h3 className="font-display text-lg font-bold text-ink-900 dark:text-white">
                  {conversation.name}
                </h3>
                <p className="text-sm text-ink-500 dark:text-ink-400">
                  {conversation.description || "No description"}
                </p>
              </>
            )}
          </div>
          {isAdmin && (
            <button
              onClick={editing ? saveRename : () => setEditing(true)}
              className="btn-outline !p-2.5"
            >
              {editing ? "Save" : <HiOutlinePencil size={16} />}
            </button>
          )}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="label !mb-0">Members ({members.length})</span>
            {isAdmin && (
              <button onClick={() => setShowAdd((s) => !s)} className="btn-ghost !py-1.5 text-xs">
                <HiOutlinePlus size={14} /> Add
              </button>
            )}
          </div>
          {showAdd && (
            <div className="mb-2 space-y-2">
              <input value={query} onChange={(e) => setQuery(e.target.value)} className="input" placeholder="Search users to add" autoFocus />
              <div className="max-h-32 space-y-1 overflow-y-auto">
                {results.map((u) => (
                  <button
                    key={u._id}
                    onClick={() => addMember(u._id)}
                    className="flex w-full items-center gap-2 rounded-lg p-2 text-left hover:bg-ink-100 dark:hover:bg-ink-800"
                  >
                    <Avatar src={u.avatarUrl} name={u.fullName} size={28} />
                    <span className="text-sm font-medium">{u.fullName}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="max-h-56 space-y-1 overflow-y-auto">
            {members.map((m) => {
              const isOwner = conversation.ownerId === m!._id;
              const isMemberAdmin = conversation.adminIds?.includes(m!._id);
              return (
                <div key={m!._id} className="flex items-center gap-3 rounded-lg p-2">
                  <Avatar src={m!.avatarUrl} name={m!.fullName} size={36} status={m!.status} />
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-ink-800 dark:text-ink-100">
                      {m!.fullName} {m!._id === user?._id && "(you)"}
                    </div>
                    <div className="text-xs text-ink-500">@{m!.username}</div>
                  </div>
                  {isOwner && <span className="chip bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">Owner</span>}
                  {isMemberAdmin && !isOwner && <span className="chip bg-accent-100 text-accent-700 dark:bg-accent-500/20 dark:text-accent-300">Admin</span>}
                  {isAdmin && !isOwner && m!._id !== user?._id && (
                    <button
                      onClick={() => removeMember(m!._id)}
                      className="btn-ghost !p-2 text-error-500 hover:bg-error-50 dark:hover:bg-error-500/10"
                    >
                      <HiOutlineUserRemove size={16} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
}
