import { useState } from "react";
import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineUser,
  HiOutlineCalendar,
  HiOutlinePencil,
  HiOutlineCheck,
  HiOutlineX,
} from "react-icons/hi";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { Avatar, Badge } from "../components/ui";
import { avatarUrl, formatLastSeen } from "../lib/utils";

export default function ProfilePage() {
  const { userId } = useParams();
  const { user: me, updateProfile } = useAuth();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    fullName: me?.fullName || "",
    username: me?.username || "",
    bio: me?.bio || "",
    phone: me?.phone || "",
    email: me?.email || "",
    avatarUrl: me?.avatarUrl || "",
  });

  const isOwn = !userId || userId === me?._id;
  const profile = isOwn ? me : api.users.me(userId || "");

  if (!profile) {
    return (
      <div className="flex h-full items-center justify-center text-ink-400">
        User not found.
      </div>
    );
  }

  const save = () => {
    updateProfile(form);
    setEditing(false);
    toast("Profile updated", "success");
  };

  const onAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = () => setForm({ ...form, avatarUrl: reader.result as string });
    reader.readAsDataURL(file);
  };

  return (
    <div className="h-full overflow-y-auto bg-ink-50 dark:bg-ink-950">
      <div className="mx-auto max-w-2xl p-6 lg:p-8">
        {/* Banner */}
        <div className="glass-card overflow-hidden">
          <div className="h-32 bg-gradient-to-br from-brand-500 via-brand-600 to-accent-600" />
          <div className="relative px-6 pb-6">
            <div className="absolute -top-12 left-6">
              <Avatar
                src={editing ? form.avatarUrl : profile.avatarUrl}
                name={profile.fullName}
                size={96}
                status={profile.status}
                ring
              />
            </div>
            {isOwn && editing && (
              <label className="absolute -top-10 left-32 cursor-pointer rounded-lg bg-ink-900/70 px-3 py-1.5 text-xs font-semibold text-white">
                Change photo
                <input type="file" accept="image/*" onChange={onAvatar} className="hidden" />
              </label>
            )}
            <div className="pt-14">
              {editing ? (
                <input
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="input mb-1 font-display text-xl font-bold"
                />
              ) : (
                <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
                  {profile.fullName}
                </h1>
              )}
              <p className="text-sm text-ink-500 dark:text-ink-400">
                @{profile.username}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <Badge color={profile.status === "online" ? "success" : "neutral"}>
                  {formatLastSeen(profile.lastSeen, profile.status)}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="glass-card mt-4 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
              {isOwn ? "Your information" : "Profile"}
            </h2>
            {isOwn && !editing && (
              <button onClick={() => setEditing(true)} className="btn-outline !py-2">
                <HiOutlinePencil size={16} /> Edit
              </button>
            )}
            {isOwn && editing && (
              <div className="flex gap-2">
                <button onClick={() => setEditing(false)} className="btn-ghost !py-2"><HiOutlineX size={16} /></button>
                <button onClick={save} className="btn-primary !py-2"><HiOutlineCheck size={16} /> Save</button>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <Field
              icon={<HiOutlineUser size={18} />}
              label="Full name"
              value={profile.fullName}
              editing={editing}
              formValue={form.fullName}
              onChange={(v) => setForm({ ...form, fullName: v })}
            />
            <Field
              icon={<HiOutlineUser size={18} />}
              label="Username"
              value={profile.username}
              editing={editing}
              formValue={form.username}
              onChange={(v) => setForm({ ...form, username: v })}
            />
            <Field
              icon={<HiOutlineMail size={18} />}
              label="Email"
              value={profile.email}
              editing={editing}
              formValue={form.email}
              onChange={(v) => setForm({ ...form, email: v })}
            />
            <Field
              icon={<HiOutlinePhone size={18} />}
              label="Phone"
              value={profile.phone || "Not set"}
              editing={editing}
              formValue={form.phone}
              onChange={(v) => setForm({ ...form, phone: v })}
            />
            <div>
              <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-500">
                <HiOutlineUser size={14} /> Bio
              </div>
              {editing ? (
                <textarea
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  className="input"
                  rows={3}
                  placeholder="Tell people about yourself"
                />
              ) : (
                <p className="text-sm text-ink-700 dark:text-ink-200">
                  {profile.bio || "No bio yet"}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-ink-400">
              <HiOutlineCalendar size={14} /> Joined {new Date(profile.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  icon,
  label,
  value,
  editing,
  formValue,
  onChange,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  editing: boolean;
  formValue: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-400">
        {icon}
      </div>
      <div className="flex-1">
        <div className="text-xs font-semibold uppercase tracking-wide text-ink-500">{label}</div>
        {editing ? (
          <input value={formValue} onChange={(e) => onChange(e.target.value)} className="input" />
        ) : (
          <div className="text-sm font-medium text-ink-800 dark:text-ink-100">{value}</div>
        )}
      </div>
    </div>
  );
}
