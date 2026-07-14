import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiOutlineUser, HiOutlineMail, HiOutlineLockClosed, HiArrowRight } from "react-icons/hi";
import AuthLayout from "../layout/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function Register() {
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      await register(form);
      toast("Account created. Welcome to Nexus!", "success");
      navigate("/app");
    } catch (err: any) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join the workspace in seconds. No credit card required."
    >
      <form onSubmit={submit} className="space-y-5">
        {error && (
          <div className="rounded-xl bg-error-50 dark:bg-error-500/10 px-4 py-3 text-sm font-medium text-error-700 dark:text-error-400">
            {error}
          </div>
        )}
        <div>
          <label className="label">Full name</label>
          <div className="relative">
            <HiOutlineUser
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
              size={18}
            />
            <input
              required
              value={form.fullName}
              onChange={set("fullName")}
              className="input pl-11"
              placeholder="Jane Cooper"
            />
          </div>
        </div>
        <div>
          <label className="label">Username</label>
          <div className="relative">
            <HiOutlineUser
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
              size={18}
            />
            <input
              required
              value={form.username}
              onChange={set("username")}
              className="input pl-11"
              placeholder="jane_cooper"
            />
          </div>
        </div>
        <div>
          <label className="label">Email</label>
          <div className="relative">
            <HiOutlineMail
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
              size={18}
            />
            <input
              type="email"
              required
              value={form.email}
              onChange={set("email")}
              className="input pl-11"
              placeholder="jane@company.com"
            />
          </div>
        </div>
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <HiOutlineLockClosed
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
              size={18}
            />
            <input
              type="password"
              required
              value={form.password}
              onChange={set("password")}
              className="input pl-11"
              placeholder="At least 6 characters"
            />
          </div>
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full py-3">
          {loading ? "Creating account…" : "Create account"} {!loading && <HiArrowRight />}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-500 dark:text-ink-400">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
