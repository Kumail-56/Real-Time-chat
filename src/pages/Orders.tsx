import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package,
  PackageOpen,
  Truck,
  CheckCircle2,
  XCircle,
  ShoppingBag,
  ChevronDown,
  Clock,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { formatPrice, formatDate } from '../lib/utils';
import type { Order, OrderItem } from '../types';

const STATUS_STEPS = ['pending', 'processing', 'shipped', 'delivered'] as const;

const STATUS_CONFIG: Record<
  Order['status'],
  { label: string; badge: string; icon: typeof Clock }
> = {
  pending: {
    label: 'Pending',
    badge: 'bg-warning-100 text-warning-700 dark:bg-warning-900/40 dark:text-warning-300',
    icon: Clock,
  },
  processing: {
    label: 'Processing',
    badge: 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300',
    icon: Package,
  },
  shipped: {
    label: 'Shipped',
    badge: 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300',
    icon: Truck,
  },
  delivered: {
    label: 'Delivered',
    badge: 'bg-success-100 text-success-700 dark:bg-success-900/40 dark:text-success-300',
    icon: CheckCircle2,
  },
  cancelled: {
    label: 'Cancelled',
    badge: 'bg-error-100 text-error-700 dark:bg-error-900/40 dark:text-error-300',
    icon: XCircle,
  },
};

const STEP_ICONS: Record<string, typeof Clock> = {
  pending: Clock,
  processing: Package,
  shipped: Truck,
  delivered: CheckCircle2,
};

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    async function loadOrders() {
      if (!user) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const { data } = await supabase
        .from('orders')
        .select('*, items:order_items(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      setOrders((data ?? []) as unknown as Order[]);
      setLoading(false);
    }
    loadOrders();
  }, [user]);

  // Loading skeleton state
  if (loading) {
    return (
      <div className="container-page py-8 md:py-12">
        <div className="mb-6 md:mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-neutral-900 dark:text-white">
            Orders
          </h1>
          <p className="mt-1 text-gray-500 dark:text-neutral-400">Loading your orders…</p>
        </div>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="card overflow-hidden"
            >
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="h-5 w-32 skeleton rounded" />
                  <div className="h-5 w-20 skeleton rounded-full" />
                </div>
                <div className="h-4 w-40 skeleton rounded" />
                <div className="h-px bg-gray-100 dark:bg-neutral-800 my-3" />
                <div className="flex gap-3">
                  <div className="h-16 w-16 skeleton rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 skeleton rounded" />
                    <div className="h-3 w-1/2 skeleton rounded" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Empty state
  if (orders.length === 0) {
    return (
      <div className="container-page py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto flex max-w-md flex-col items-center justify-center py-16 text-center"
        >
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gray-100 dark:bg-neutral-800">
            <PackageOpen className="h-12 w-12 text-gray-400 dark:text-neutral-500" />
          </div>
          <h1 className="mt-6 font-display text-2xl font-bold text-neutral-900 dark:text-white">
            No orders yet
          </h1>
          <p className="mt-2 text-gray-500 dark:text-neutral-400">
            When you place an order, it will appear here so you can track its status and review your purchases.
          </p>
          <Link to="/shop" className="btn-primary mt-8">
            <ShoppingBag className="h-4 w-4" /> Start Shopping
          </Link>
        </motion.div>
      </div>
    );
  }

  const currentStepIndex = (status: Order['status']): number => {
    if (status === 'cancelled') return -1;
    return STATUS_STEPS.indexOf(status as (typeof STATUS_STEPS)[number]);
  };

  return (
    <div className="container-page py-8 md:py-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-6 md:mb-8"
      >
        <h1 className="font-display text-3xl md:text-4xl font-bold text-neutral-900 dark:text-white">
          Your Orders
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-neutral-400">
          {orders.length} {orders.length === 1 ? 'order' : 'orders'} placed
        </p>
      </motion.div>

      {/* Orders list */}
      <div className="space-y-5">
        {orders.map((order, index) => {
          const isExpanded = expandedId === order.id;
          const stepIndex = currentStepIndex(order.status);
          const isCancelled = order.status === 'cancelled';
          const StatusIcon = STATUS_CONFIG[order.status].icon;

          return (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: Math.min(index * 0.08, 0.4) }}
              className="card overflow-hidden"
            >
              {/* Order header row */}
              <button
                onClick={() => setExpandedId(isExpanded ? null : order.id)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-gray-50 dark:hover:bg-neutral-800/50"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 dark:bg-primary-900/30">
                    <StatusIcon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display font-semibold text-neutral-900 dark:text-white">
                        {order.order_number}
                      </span>
                      <span className={`badge ${STATUS_CONFIG[order.status].badge}`}>
                        {STATUS_CONFIG[order.status].label}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-neutral-400">
                      Placed on {formatDate(order.created_at)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <p className="text-sm text-gray-500 dark:text-neutral-400">Total</p>
                    <p className="font-bold text-neutral-900 dark:text-white">
                      {formatPrice(order.total)}
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 text-gray-400 transition-transform duration-300 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </div>
              </button>

              {/* Expanded content */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="overflow-hidden border-t border-gray-100 dark:border-neutral-800"
                  >
                    <div className="p-5 space-y-6">
                      {/* Tracking timeline */}
                      {!isCancelled ? (
                        <div>
                          <h3 className="label mb-4">Order Tracking</h3>
                          <div className="relative flex justify-between">
                            {/* Progress line */}
                            <div className="absolute left-0 right-0 top-5 h-0.5 bg-gray-200 dark:bg-neutral-800" />
                            <div
                              className="absolute left-0 top-5 h-0.5 bg-primary-500 transition-all duration-500"
                              style={{
                                width: `${
                                  stepIndex >= 0
                                    ? (stepIndex / (STATUS_STEPS.length - 1)) * 100
                                    : 0
                                }%`,
                              }}
                            />
                            {/* Steps */}
                            {STATUS_STEPS.map((step, i) => {
                              const StepIcon = STEP_ICONS[step];
                              const isComplete = i <= stepIndex;
                              const isCurrent = i === stepIndex;
                              return (
                                <div
                                  key={step}
                                  className="relative z-10 flex flex-col items-center gap-2"
                                >
                                  <div
                                    className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                                      isComplete
                                        ? 'border-primary-500 bg-primary-500 text-white'
                                        : 'border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-gray-400'
                                    } ${isCurrent ? 'ring-4 ring-primary-500/20 scale-110' : ''}`}
                                  >
                                    <StepIcon className="h-5 w-5" />
                                  </div>
                                  <span
                                    className={`text-xs font-medium capitalize ${
                                      isComplete
                                        ? 'text-primary-600 dark:text-primary-400'
                                        : 'text-gray-400 dark:text-neutral-500'
                                    }`}
                                  >
                                    {step}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3 rounded-lg border border-error-200 dark:border-error-900/50 bg-error-50 dark:bg-error-950/30 p-4">
                          <XCircle className="h-5 w-5 text-error-500" />
                          <p className="text-sm text-error-700 dark:text-error-300">
                            This order was cancelled. If you believe this is an error, please contact support.
                          </p>
                        </div>
                      )}

                      {/* Shipping address */}
                      {order.shipping_address && (
                        <div className="flex items-start gap-3 rounded-lg bg-gray-50 dark:bg-neutral-800/50 p-4">
                          <MapPin className="h-5 w-5 text-gray-400 dark:text-neutral-500 shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-neutral-400">
                              Shipping Address
                            </p>
                            <p className="mt-1 text-sm text-neutral-700 dark:text-neutral-300">
                              {order.shipping_address.full_name}
                              {order.shipping_address.phone && ` · ${order.shipping_address.phone}`}
                              <br />
                              {order.shipping_address.address_line1}
                              {order.shipping_address.address_line2 && `, ${order.shipping_address.address_line2}`}
                              <br />
                              {order.shipping_address.city}
                              {order.shipping_address.state && `, ${order.shipping_address.state}`}
                              {order.shipping_address.postal_code && ` ${order.shipping_address.postal_code}`}
                              <br />
                              {order.shipping_address.country}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Items */}
                      <div>
                        <h3 className="label mb-3">
                          Items ({order.items?.length ?? 0})
                        </h3>
                        <ul className="divide-y divide-gray-100 dark:divide-neutral-800">
                          {(order.items ?? []).map((item: OrderItem) => (
                            <li key={item.id} className="flex gap-4 py-3">
                              {/* Image */}
                              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-neutral-800">
                                {item.image ? (
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center">
                                    <Package className="h-6 w-6 text-gray-300 dark:text-neutral-600" />
                                  </div>
                                )}
                              </div>
                              {/* Details */}
                              <div className="flex flex-1 flex-col">
                                <p className="text-sm font-medium text-neutral-900 dark:text-white line-clamp-1">
                                  {item.name}
                                </p>
                                <div className="mt-1 flex flex-wrap items-center gap-2">
                                  {item.size && (
                                    <span className="badge bg-gray-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                                      Size: {item.size}
                                    </span>
                                  )}
                                  {item.color && (
                                    <span className="badge bg-gray-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                                      Color: {item.color}
                                    </span>
                                  )}
                                  <span className="text-xs text-gray-500 dark:text-neutral-400">
                                    Qty: {item.quantity}
                                  </span>
                                </div>
                              </div>
                              {/* Price */}
                              <div className="text-right shrink-0">
                                <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                                  {formatPrice(item.price * item.quantity)}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-neutral-400">
                                  {formatPrice(item.price)} each
                                </p>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Summary */}
                      <div className="rounded-lg bg-gray-50 dark:bg-neutral-800/50 p-4 space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500 dark:text-neutral-400">Subtotal</span>
                          <span className="font-medium text-neutral-900 dark:text-white">
                            {formatPrice(order.subtotal)}
                          </span>
                        </div>
                        {order.discount > 0 && (
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-success-600 dark:text-success-400">Discount</span>
                            <span className="font-medium text-success-600 dark:text-success-400">
                              -{formatPrice(order.discount)}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500 dark:text-neutral-400">Tax</span>
                          <span className="font-medium text-neutral-900 dark:text-white">
                            {formatPrice(order.tax)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-500 dark:text-neutral-400">Shipping</span>
                          <span className="font-medium text-neutral-900 dark:text-white">
                            {order.shipping === 0 ? (
                              <span className="text-success-600 dark:text-success-400">Free</span>
                            ) : (
                              formatPrice(order.shipping)
                            )}
                          </span>
                        </div>
                        <div className="flex items-center justify-between border-t border-gray-200 dark:border-neutral-700 pt-2 mt-2">
                          <span className="font-display font-semibold text-neutral-900 dark:text-white">
                            Total
                          </span>
                          <span className="font-display text-lg font-bold text-neutral-900 dark:text-white">
                            {formatPrice(order.total)}
                          </span>
                        </div>
                        {order.payment_method && (
                          <p className="pt-1 text-xs text-gray-400 dark:text-neutral-500">
                            Paid via {order.payment_method}
                            {order.coupon_code && ` · Coupon: ${order.coupon_code}`}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Continue shopping */}
      <div className="mt-8 text-center">
        <Link to="/shop" className="btn-outline">
          <ShoppingBag className="h-4 w-4" /> Continue Shopping
        </Link>
      </div>
    </div>
  );
}
