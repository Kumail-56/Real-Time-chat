import { Link } from "react-router-dom";
import { HiOutlineEmojiSad } from "react-icons/hi";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ink-50 px-6 text-center dark:bg-ink-950">
      <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-500/10 to-accent-500/10 text-brand-500">
        <HiOutlineEmojiSad size={48} />
      </div>
      <h1 className="font-display text-6xl font-extrabold text-ink-900 dark:text-white">404</h1>
      <p className="mt-3 text-lg text-ink-600 dark:text-ink-400">
        The page you're looking for doesn't exist.
      </p>
      <Link to="/" className="btn-primary mt-6">
        Back to home
      </Link>
    </div>
  );
}
