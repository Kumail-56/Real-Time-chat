import { useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Package,
  ShoppingBag,
  ArrowRight,
  Mail,
  Truck,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../lib/utils';

interface OrderState {
  orderNumber?: string;
  total?: number;
  paymentMethod?: string;
  email?: string;
}

export default function OrderSuccess() {
  const { clearCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const order = (location.state as OrderState | null) ?? {};

  // Clear any remaining cart state on mount
  useEffect(() => {
    clearCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-2xl">
        {/* Success animation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="flex flex-col items-center text-center"
        >
          {/* Animated check */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
            className="relative flex h-28 w-28 items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="absolute inset-0 rounded-full bg-success-500/20"
            />
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.15, duration: 0.4 }}
              className="absolute inset-2 rounded-full bg-success-500/30"
            />
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 12 }}
              className="relative flex h-20 w-20 items-center justify-center rounded-full bg-success-500 shadow-lg shadow-success-500/30"
            >
              <motion.div
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.4, ease: 'easeOut' }}
              >
                <CheckCircle2 className="h-10 w-10 text-white" strokeWidth={2.5} />
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Confetti dots */}
          {[...Array(6)].map((_, i) => (
            <motion.span
              key={i}
              className="absolute h-2 w-2 rounded-full"
              style={{
                background: ['#339dff', '#f98307', '#22c55e', '#f59e0b', '#1d7bf5', '#ffc043'][i],
              }}
              initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
              animate={{
                x: [0, (i - 3) * 40],
                y: [0, -60 - i * 10],
                opacity: [1, 0],
                scale: [0, 1, 0],
              }}
              transition={{ delay: 0.3 + i * 0.05, duration: 0.8, ease: 'easeOut' }}
            />
          ))}

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.4 }}
            className="mt-8 font-display text-3xl md:text-4xl font-bold text-neutral-900 dark:text-white"
          >
            Thank You for Your Order!
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.4 }}
            className="mt-3 text-gray-500 dark:text-neutral-400 max-w-md"
          >
            Your order has been placed successfully. We've sent a confirmation email
            {order.email ? ` to ${order.email}` : ' to your inbox'} and will notify you when it ships.
          </motion.p>
        </motion.div>

        {/* Order details card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="card mt-10 p-6 md:p-8"
        >
          <div className="flex items-center gap-3 border-b border-gray-100 dark:border-neutral-800 pb-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900/40">
              <Package className="h-5 w-5 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
                Order Summary
              </h2>
              {order.orderNumber ? (
                <p className="text-sm text-gray-500 dark:text-neutral-400">
                  Order Number:{' '}
                  <span className="font-mono font-semibold text-primary-600 dark:text-primary-400">
                    {order.orderNumber}
                  </span>
                </p>
              ) : (
                <p className="text-sm text-gray-500 dark:text-neutral-400">
                  Your order is being processed.
                </p>
              )}
            </div>
          </div>

          {/* Status timeline */}
          <div className="mt-6 flex items-center justify-between">
            <Step icon={<CheckCircle2 className="h-5 w-5" />} label="Confirmed" active />
            <div className="h-0.5 flex-1 mx-2 rounded bg-gray-200 dark:bg-neutral-800" />
            <Step icon={<Package className="h-5 w-5" />} label="Processing" />
            <div className="h-0.5 flex-1 mx-2 rounded bg-gray-200 dark:bg-neutral-800" />
            <Step icon={<Truck className="h-5 w-5" />} label="Shipped" />
            <div className="h-0.5 flex-1 mx-2 rounded bg-gray-200 dark:bg-neutral-800" />
            <Step icon={<ShoppingBag className="h-5 w-5" />} label="Delivered" />
          </div>

          {/* Details grid */}
          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-gray-100 dark:border-neutral-800 pt-6">
            {order.total !== undefined && (
              <div>
                <dt className="text-xs uppercase tracking-wide text-gray-500 dark:text-neutral-500">
                  Total Amount
                </dt>
                <dd className="mt-1 font-display text-xl font-bold text-neutral-900 dark:text-white">
                  {formatPrice(order.total)}
                </dd>
              </div>
            )}
            {order.paymentMethod && (
              <div>
                <dt className="text-xs uppercase tracking-wide text-gray-500 dark:text-neutral-500">
                  Payment Method
                </dt>
                <dd className="mt-1 text-sm font-medium text-neutral-900 dark:text-white">
                  {order.paymentMethod}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-xs uppercase tracking-wide text-gray-500 dark:text-neutral-500">
                Order Status
              </dt>
              <dd className="mt-1">
                <span className="badge bg-success-100 dark:bg-success-900/40 text-success-700 dark:text-success-300">
                  Pending
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-gray-500 dark:text-neutral-500">
                Estimated Delivery
              </dt>
              <dd className="mt-1 text-sm font-medium text-neutral-900 dark:text-white">
                3–5 business days
              </dd>
            </div>
          </dl>

          {/* Email note */}
          <div className="mt-6 flex items-start gap-3 rounded-lg bg-primary-50 dark:bg-primary-950/30 p-4">
            <Mail className="h-5 w-5 shrink-0 text-primary-600 dark:text-primary-400" />
            <p className="text-sm text-primary-700 dark:text-primary-300">
              A confirmation email with your order details and tracking information will arrive
              shortly. You can track your order anytime from the Orders page.
            </p>
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.4 }}
          className="mt-8 flex flex-col sm:flex-row gap-3"
        >
          <button
            onClick={() => navigate('/shop')}
            className="btn-primary flex-1 justify-center"
          >
            <ShoppingBag className="h-4 w-4" /> Continue Shopping
          </button>
          <button
            onClick={() => navigate('/orders')}
            className="btn-outline flex-1 justify-center"
          >
            View Orders <ArrowRight className="h-4 w-4" />
          </button>
        </motion.div>

        {/* Back home link */}
        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-sm text-gray-500 dark:text-neutral-400 hover:text-primary-600 dark:hover:text-primary-400 transition"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ---------- Step component ---------- */
interface StepProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}

function Step({ icon, label, active }: StepProps) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
          active
            ? 'bg-success-500 text-white'
            : 'bg-gray-100 dark:bg-neutral-800 text-gray-400 dark:text-neutral-500'
        }`}
      >
        {active ? <CheckCircle2 className="h-5 w-5" /> : icon}
      </div>
      <span
        className={`text-xs font-medium ${
          active
            ? 'text-success-600 dark:text-success-400'
            : 'text-gray-400 dark:text-neutral-500'
        }`}
      >
        {label}
      </span>
    </div>
  );
}
