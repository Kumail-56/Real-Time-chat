import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ArrowRight, ArrowLeft, ShoppingBag, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ForgotPassword() {
  const { resetPassword } = useAuth();
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email) {
      setError('Please enter your email address.');
      return;
    }

    setSubmitting(true);
    const { error: resetError } = await resetPassword(email);
    setSubmitting(false);

    if (resetError) {
      setError(resetError);
      toast(resetError, 'error');
      return;
    }

    setSent(true);
    toast('Password reset instructions sent.', 'success');
  };

  const isLoading = submitting;

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950 flex flex-col">
      {/* Top bar with logo */}
      <header className="px-6 py-6">
        <Link to="/" className="inline-flex items-center gap-2.5 w-fit">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600">
            <ShoppingBag className="h-5 w-5 text-white" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-neutral-900 dark:text-white">LUXE</span>
        </Link>
      </header>

      {/* Centered card */}
      <div className="flex-1 flex items-center justify-center px-6 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="card w-full max-w-md p-8 sm:p-10 shadow-xl"
        >
          {!sent ? (
            <>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 dark:bg-primary-500/10 mb-6">
                <Mail className="h-7 w-7 text-primary-600 dark:text-primary-400" />
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-white">
                Forgot your password?
              </h1>
              <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                No worries — enter your email below and we'll send you instructions to reset your password.
              </p>

              {/* Error message */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-6 flex items-start gap-3 rounded-lg border border-error-200 dark:border-error-500/30 bg-error-50 dark:bg-error-500/10 px-4 py-3"
                >
                  <AlertCircle className="h-5 w-5 shrink-0 text-error-500 mt-0.5" />
                  <p className="text-sm text-error-700 dark:text-error-300">{error}</p>
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                <div>
                  <label htmlFor="email" className="label">Email address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-neutral-500 pointer-events-none" />
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="input pl-11"
                      disabled={isLoading}
                      autoFocus
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary w-full py-3 text-base" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" /> Sending…
                    </>
                  ) : (
                    <>
                      Send reset instructions <ArrowRight className="h-5 w-5" />
                    </>
                  )}
                </button>
              </form>

              <Link
                to="/login"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition"
              >
                <ArrowLeft className="h-4 w-4" /> Back to sign in
              </Link>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="text-center py-4"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 200, damping: 15 }}
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success-50 dark:bg-success-500/10 mb-6"
              >
                <CheckCircle2 className="h-9 w-9 text-success-500" />
              </motion.div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-white">
                Check your email
              </h1>
              <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                We've sent password reset instructions to{' '}
                <span className="font-semibold text-neutral-900 dark:text-white">{email}</span>.
                Follow the link in the email to reset your password.
              </p>

              <div className="mt-6 rounded-lg border border-gray-200 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-800/50 px-4 py-3">
                <p className="text-xs text-neutral-500 dark:text-neutral-500">
                  Didn't receive the email? Check your spam folder, or{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setError(null);
                    }}
                    className="font-semibold text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    try a different address
                  </button>
                  .
                </p>
              </div>

              <Link
                to="/login"
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition"
              >
                <ArrowLeft className="h-4 w-4" /> Back to sign in
              </Link>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="px-6 pb-6 text-center">
        <p className="text-xs text-neutral-400 dark:text-neutral-600">
          &copy; {new Date().getFullYear()} LUXE. Crafted for modern shopping.
        </p>
      </footer>
    </div>
  );
}
