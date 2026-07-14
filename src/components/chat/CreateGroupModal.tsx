import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HiOutlineSearch, HiOutlineUserGroup } from "react-icons/hi";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { api } from "../../lib/api";
import { Avatar, Modal } from "../ui";
import { cx } from "../../lib/utils";

export default function CreateGroupModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    if (!open || !user) return;
    const q = query || "";
    setResults(api.users.search(q, user._id));
  }, [open, query, user]);

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  const create = () => {
    if (!user) return;
    if (!name.trim()) {
      toast("Group name is required", "error");
      return;
    }
    if (selected.size === 0) {
      toast("Add at least one member", "error");
      return;
    }
    const c = api.conversations.createGroup({
      name: name.trim(),
      description: description.trim(),
      ownerId: user._id,
      memberIds: [...selected],
    });
    toast("Group created", "success");
    setName("");
    setDescription("");
    setSelected(new Set());
    onClose();
    navigate(`/app/chat/${c._id}`);
  };

  return (
    <Modal open={open} onClose={onClose} title="Create a group" size="lg">
      <div className="space-y-4">
        <div>
          <label className="label">Group name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input"
            placeholder="Design Guild"
          />
        </div>
        <div>
          <label className="label">Description</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input"
            placeholder="What is this group about?"
          />
        </div>
        <div>
          <label className="label">Add members ({selected.size} selected)</label>
          <div className="relative mb-2">
            <HiOutlineSearch
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
              size={18}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input pl-10"
              placeholder="Search users"
            />
          </div>
          <div className="max-h-56 space-y-1 overflow-y-auto rounded-xl border border-ink-200 p-1 dark:border-ink-800">
            {results.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-ink-400">
                No users found
              </p>
            ) : (
              results.map((u) => (
                <button
                  key={u._id}
                  onClick={() => toggle(u._id)}
                  className={cx(
                    "flex w-full items-center gap-3 rounded-lg p-2 text-left transition",
                    selected.has(u._id)
                      ? "bg-brand-50 dark:bg-brand-500/10"
                      : "hover:bg-ink-100 dark:hover:bg-ink-800"
                  )}
                >
                  <Avatar src={u.avatarUrl} name={u.fullName} size={36} status={u.status} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-ink-800 dark:text-ink-100">
                      {u.fullName}
                    </div>
                    <div className="truncate text-xs text-ink-500">@{u.username}</div>
                  </div>
                  <div
                    className={cx(
                      "flex h-5 w-5 items-center justify-center rounded-full border-2",
                      selected.has(u._id)
                        ? "border-brand-500 bg-brand-500 text-white"
                        : "border-ink-300 dark:border-ink-600"
                    )}
                  >
                    {selected.has(u._id) && (
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6l3 3 5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="btn-ghost">
            Cancel
          </button>
          <button onClick={create} className="btn-primary">
            <HiOutlineUserGroup /> Create group
          </button>
        </div>
      </div>
    </Modal>
  );
}
