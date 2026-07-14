import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  Ticket,
  Plus,
  Pencil,
  Trash2,
  X,
  Loader2,
  Search,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  UserCircle,
  ChevronDown,
  ImageOff,
  Inbox,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice, formatDate } from '../lib/utils';
import type {
  Product,
  ProductWithCategory,
  Category,
  Order,
  Coupon,
  UserProfile,
} from '../types';

/* ------------------------------------------------------------------ */
/*  Constants & helpers                                               */
/* ------------------------------------------------------------------ */

type TabId = 'overview' | 'products' | 'categories' | 'orders' | 'users' | 'coupons';

const TABS: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'coupons', label: 'Coupons', icon: Ticket },
];

const ORDER_STATUSES: Order['status'][] = [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

const STATUS_STYLES: Record<Order['status'], string> = {
  pending: 'bg-warning-100 text-warning-700 dark:bg-warning-500/15 dark:text-warning-400',
  processing: 'bg-primary-100 text-primary-700 dark:bg-primary-500/15 dark:text-primary-400',
  shipped: 'bg-accent-100 text-accent-700 dark:bg-accent-500/15 dark:text-accent-400',
  delivered: 'bg-success-100 text-success-700 dark:bg-success-500/15 dark:text-success-400',
  cancelled: 'bg-error-100 text-error-700 dark:bg-error-500/15 dark:text-error-400',
};

/** Split a comma-separated string into a trimmed, de-duplicated, non-empty array. */
function splitList(value: string): string[] {
  return Array.from(
    new Set(
      value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  );
}

/* ------------------------------------------------------------------ */
/*  Shared small UI primitives                                        */
/* ------------------------------------------------------------------ */

function SectionHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="font-display text-xl font-bold sm:text-2xl">{title}</h2>
        {description && (
          <p className="mt-1 text-sm text-gray-500 dark:text-neutral-400">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

function TableWrap({ children }: { children: ReactNode }) {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">{children}</table>
      </div>
    </div>
  );
}

function Th({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <th
      className={`whitespace-nowrap border-b border-gray-200 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-800/50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-neutral-400 ${className}`}
    >
      {children}
    </th>
  );
}

function Td({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <td className={`border-b border-gray-100 dark:border-neutral-800/70 px-4 py-3 align-middle ${className}`}>
      {children}
    </td>
  );
}

function EmptyState({
  icon: Icon,
  title,
  message,
  action,
}: {
  icon: typeof Inbox;
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <div className="rounded-full bg-gray-100 dark:bg-neutral-800 p-4">
        <Icon className="h-7 w-7 text-gray-400 dark:text-neutral-500" />
      </div>
      <div>
        <h3 className="font-display text-lg font-semibold">{title}</h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-neutral-400">{message}</p>
      </div>
      {action}
    </div>
  );
}

function RowSkeleton({ cols }: { cols: number }) {
  return (
    <>
      {Array.from({ length: 5 }).map((_, r) => (
        <tr key={r}>
          {Array.from({ length: cols }).map((__, c) => (
            <Td key={c}>
              <div className="skeleton h-5 w-full max-w-[160px]" />
            </Td>
          ))}
        </tr>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Modal shell                                                        */
/* ------------------------------------------------------------------ */

function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto p-4 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            className="relative z-10 my-4 w-full max-w-2xl rounded-2xl border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-2xl"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-200 dark:border-neutral-800 px-6 py-4">
              <h3 className="font-display text-lg font-bold">{title}</h3>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[calc(100vh-12rem)] overflow-y-auto px-6 py-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  Confirm dialog                                                     */
/* ------------------------------------------------------------------ */

function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
  busy,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  busy: boolean;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[95] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onCancel} />
          <motion.div
            className="relative z-10 w-full max-w-md rounded-2xl border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-2xl"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-error-100 dark:bg-error-500/15 p-2.5">
                <AlertTriangle className="h-6 w-6 text-error-500" />
              </div>
              <div className="flex-1">
                <h3 className="font-display text-lg font-bold">{title}</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-neutral-400">{message}</p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button className="btn-outline" onClick={onCancel} disabled={busy}>
                Cancel
              </button>
              <button
                className="btn bg-error-600 text-white hover:bg-error-700 active:scale-[0.98]"
                onClick={onConfirm}
                disabled={busy}
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  Field helpers                                                      */
/* ------------------------------------------------------------------ */

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-gray-200 dark:border-neutral-800 px-3 py-2.5 transition hover:bg-gray-50 dark:hover:bg-neutral-800/60">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-gray-300 dark:border-neutral-600 text-primary-600 focus:ring-primary-500/50"
      />
      <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">{label}</span>
    </label>
  );
}

/* ------------------------------------------------------------------ */
/*  Stat card                                                          */
/* ------------------------------------------------------------------ */

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  accent = 'primary',
  loading,
  delay = 0,
}: {
  icon: typeof TrendingUp;
  label: string;
  value: string;
  hint?: string;
  accent?: 'primary' | 'accent' | 'success' | 'warning';
  loading?: boolean;
  delay?: number;
}) {
  const accents: Record<string, string> = {
    primary: 'bg-primary-100 text-primary-600 dark:bg-primary-500/15 dark:text-primary-400',
    accent: 'bg-accent-100 text-accent-600 dark:bg-accent-500/15 dark:text-accent-400',
    success: 'bg-success-100 text-success-600 dark:bg-success-500/15 dark:text-success-400',
    warning: 'bg-warning-100 text-warning-600 dark:bg-warning-500/15 dark:text-warning-400',
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="card p-5"
    >
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500 dark:text-neutral-400">{label}</p>
          {loading ? (
            <div className="skeleton mt-2 h-7 w-28" />
          ) : (
            <p className="mt-2 font-display text-2xl font-bold tracking-tight">{value}</p>
          )}
          {hint && !loading && (
            <p className="mt-1 text-xs text-gray-400 dark:text-neutral-500">{hint}</p>
          )}
        </div>
        <div className={`shrink-0 rounded-xl p-3 ${accents[accent]}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </motion.div>
  );
}

/* ================================================================== */
/*  MAIN COMPONENT                                                     */
/* ================================================================== */

export default function AdminDashboard() {
  const { profile, isAdmin, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  /* ---------------- Access guard ---------------- */
  if (!authLoading && (!profile || !isAdmin)) {
    return (
      <div className="container-page py-20">
        <EmptyState
          icon={AlertTriangle}
          title="Admin access required"
          message="You don't have permission to view this page. Please sign in with an admin account."
          action={
            <Link to="/" className="btn-primary">
              Back to home
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-neutral-950">
      <div className="container-page py-6 lg:py-10">
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* ---------------- Sidebar ---------------- */}
          <aside className="lg:w-64 lg:shrink-0">
            {/* Mobile tab selector */}
            <div className="lg:hidden">
              <button
                onClick={() => setSidebarOpen((v) => !v)}
                className="btn-outline w-full justify-between"
              >
                <span className="flex items-center gap-2">
                  {(() => {
                    const tab = TABS.find((x) => x.id === activeTab)!;
                    const Icon = tab.icon;
                    return <><Icon className="h-4 w-4" />{tab.label}</>;
                  })()}
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${sidebarOpen ? 'rotate-180' : ''}`}
                />
              </button>
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.nav
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="mt-2 overflow-hidden"
                  >
                    <TabList activeTab={activeTab} onSelect={(id) => { setActiveTab(id); setSidebarOpen(false); }} />
                  </motion.nav>
                )}
              </AnimatePresence>
            </div>

            {/* Desktop sidebar */}
            <div className="hidden lg:block sticky top-6">
              <div className="card p-3">
                <TabList activeTab={activeTab} onSelect={setActiveTab} />
              </div>
              <div className="card mt-3 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-neutral-500">
                  Signed in as
                </p>
                <p className="mt-1 truncate text-sm font-medium">{profile?.email}</p>
                <span className="badge mt-2 bg-primary-100 text-primary-700 dark:bg-primary-500/15 dark:text-primary-400">
                  Admin
                </span>
              </div>
            </div>
          </aside>

          {/* ---------------- Main content ---------------- */}
          <main className="min-w-0 flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                {activeTab === 'overview' && <OverviewTab />}
                {activeTab === 'products' && <ProductsTab />}
                {activeTab === 'categories' && <CategoriesTab />}
                {activeTab === 'orders' && <OrdersTab />}
                {activeTab === 'users' && <UsersTab />}
                {activeTab === 'coupons' && <CouponsTab />}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sidebar tab list                                                   */
/* ------------------------------------------------------------------ */

function TabList({
  activeTab,
  onSelect,
}: {
  activeTab: TabId;
  onSelect: (id: TabId) => void;
}) {
  return (
    <ul className="flex flex-row gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const active = activeTab === tab.id;
        return (
          <li key={tab.id} className="shrink-0 lg:shrink">
            <button
              onClick={() => onSelect(tab.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? 'bg-primary-600 text-white shadow-sm shadow-primary-600/20'
                  : 'text-neutral-700 dark:text-neutral-300 hover:bg-gray-100 dark:hover:bg-neutral-800'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="whitespace-nowrap">{tab.label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/* ================================================================== */
/*  OVERVIEW TAB                                                       */
/* ================================================================== */

interface OverviewStats {
  productCount: number;
  orderCount: number;
  revenue: number;
  userCount: number;
}

function OverviewTab() {
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [recentOrders, setRecentOrders] = useState<(Order & { email?: string | null })[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [lowStock, setLowStock] = useState<Product[]>([]);
  const [lowStockLoading, setLowStockLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadStats() {
      const [products, orders, users] = await Promise.all([
        supabase.from('products').select('id', { count: 'exact', head: true }),
        supabase.from('orders').select('id, total'),
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
      ]);
      if (cancelled) return;
      setStats({
        productCount: products.count ?? 0,
        orderCount: orders.data?.length ?? 0,
        revenue: (orders.data ?? []).reduce((sum, o) => sum + Number(o.total), 0),
        userCount: users.count ?? 0,
      });
      setStatsLoading(false);
    }

    async function loadRecent() {
      const { data } = await supabase
        .from('orders')
        .select('id, user_id, order_number, status, total, created_at, updated_at, profiles!inner(email)')
        .order('created_at', { ascending: false })
        .limit(5);
      if (cancelled) return;
      const mapped = (data ?? []).map((o: any) => ({
        id: o.id,
        user_id: o.user_id,
        order_number: o.order_number,
        status: o.status,
        total: Number(o.total),
        created_at: o.created_at,
        updated_at: o.updated_at,
        email: o.profiles?.email ?? null,
      })) as (Order & { email?: string | null })[];
      setRecentOrders(mapped);
      setOrdersLoading(false);
    }

    async function loadLowStock() {
      const { data } = await supabase
        .from('products')
        .select('id, name, slug, stock, price, images')
        .lt('stock', 10)
        .order('stock', { ascending: true })
        .limit(8);
      if (cancelled) return;
      setLowStock((data ?? []) as unknown as Product[]);
      setLowStockLoading(false);
    }

    loadStats();
    loadRecent();
    loadLowStock();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-8">
      <SectionHeader
        title="Dashboard Overview"
        description="A quick snapshot of your store's performance."
      />

      {/* Stats grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Package}
          label="Total Products"
          value={stats ? String(stats.productCount) : '—'}
          loading={statsLoading}
          accent="primary"
          delay={0}
        />
        <StatCard
          icon={ShoppingCart}
          label="Total Orders"
          value={stats ? String(stats.orderCount) : '—'}
          loading={statsLoading}
          accent="accent"
          delay={0.05}
        />
        <StatCard
          icon={DollarSign}
          label="Total Revenue"
          value={stats ? formatPrice(stats.revenue) : '—'}
          loading={statsLoading}
          accent="success"
          delay={0.1}
        />
        <StatCard
          icon={UserCircle}
          label="Total Users"
          value={stats ? String(stats.userCount) : '—'}
          loading={statsLoading}
          accent="warning"
          delay={0.15}
        />
      </div>

      {/* Recent orders */}
      <div className="space-y-4">
        <SectionHeader title="Recent Orders" description="The latest 5 orders placed in your store." />
        {ordersLoading ? (
          <TableWrap>
            <thead>
              <tr>
                <Th>Order</Th>
                <Th>Customer</Th>
                <Th>Date</Th>
                <Th>Status</Th>
                <Th className="text-right">Total</Th>
              </tr>
            </thead>
            <tbody>
              <RowSkeleton cols={5} />
            </tbody>
          </TableWrap>
        ) : recentOrders.length === 0 ? (
          <EmptyState icon={Inbox} title="No orders yet" message="Orders will appear here once customers start checking out." />
        ) : (
          <TableWrap>
            <thead>
              <tr>
                <Th>Order</Th>
                <Th>Customer</Th>
                <Th>Date</Th>
                <Th>Status</Th>
                <Th className="text-right">Total</Th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr key={o.id} className="transition hover:bg-gray-50 dark:hover:bg-neutral-800/40">
                  <Td className="font-mono text-xs">{o.order_number}</Td>
                  <Td className="max-w-[200px] truncate">{o.email ?? '—'}</Td>
                  <Td className="whitespace-nowrap text-gray-500 dark:text-neutral-400">{formatDate(o.created_at)}</Td>
                  <Td>
                    <span className={`badge capitalize ${STATUS_STYLES[o.status]}`}>{o.status}</span>
                  </Td>
                  <Td className="text-right font-semibold">{formatPrice(o.total)}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </div>

      {/* Low stock alerts */}
      <div className="space-y-4">
        <SectionHeader
          title="Low Stock Alerts"
          description="Products with fewer than 10 units in stock."
        />
        {lowStockLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card p-4">
                <div className="skeleton h-16 w-full" />
              </div>
            ))}
          </div>
        ) : lowStock.length === 0 ? (
          <EmptyState
            icon={TrendingUp}
            title="All stocked up"
            message="No products are running low on inventory. Everything looks healthy."
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {lowStock.map((p) => (
              <div key={p.id} className="card flex items-center gap-3 p-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-neutral-800">
                  {p.images?.[0] ? (
                    <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <ImageOff className="h-5 w-5 text-gray-400" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{p.name}</p>
                  <p className="text-xs text-gray-500 dark:text-neutral-400">{formatPrice(p.price)}</p>
                </div>
                <span
                  className={`badge ${
                    p.stock === 0
                      ? 'bg-error-100 text-error-700 dark:bg-error-500/15 dark:text-error-400'
                      : 'bg-warning-100 text-warning-700 dark:bg-warning-500/15 dark:text-warning-400'
                  }`}
                >
                  {p.stock} left
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  PRODUCTS TAB                                                       */
/* ================================================================== */

interface ProductFormState {
  name: string;
  slug: string;
  description: string;
  price: string;
  discount: string;
  category_id: string;
  brand: string;
  images: string;
  sizes: string;
  colors: string;
  stock: string;
  rating: string;
  is_featured: boolean;
  is_trending: boolean;
  is_new: boolean;
  is_best_seller: boolean;
  is_flash_sale: boolean;
}

const EMPTY_PRODUCT_FORM: ProductFormState = {
  name: '',
  slug: '',
  description: '',
  price: '',
  discount: '0',
  category_id: '',
  brand: '',
  images: '',
  sizes: '',
  colors: '',
  stock: '0',
  rating: '0',
  is_featured: false,
  is_trending: false,
  is_new: false,
  is_best_seller: false,
  is_flash_sale: false,
};

function ProductsTab() {
  const { toast } = useToast();
  const [products, setProducts] = useState<ProductWithCategory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductWithCategory | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_PRODUCT_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ProductWithCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function loadProducts() {
    setLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select('*, category:categories(*)')
      .order('created_at', { ascending: false });
    if (error) {
      toast(error.message, 'error');
    } else {
      setProducts((data ?? []) as unknown as ProductWithCategory[]);
    }
    setLoading(false);
  }

  async function loadCategories() {
    const { data } = await supabase.from('categories').select('*').order('name');
    setCategories((data ?? []) as Category[]);
  }

  useEffect(() => {
    loadProducts();
    loadCategories();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.brand ?? '').toLowerCase().includes(q) ||
        (p.category?.name ?? '').toLowerCase().includes(q),
    );
  }, [products, search]);

  function openAdd() {
    setEditing(null);
    setForm(EMPTY_PRODUCT_FORM);
    setModalOpen(true);
  }

  function openEdit(p: ProductWithCategory) {
    setEditing(p);
    setForm({
      name: p.name,
      slug: p.slug,
      description: p.description ?? '',
      price: String(p.price),
      discount: String(p.discount ?? 0),
      category_id: p.category_id ?? '',
      brand: p.brand ?? '',
      images: (p.images ?? []).join(', '),
      sizes: (p.sizes ?? []).join(', '),
      colors: (p.colors ?? []).join(', '),
      stock: String(p.stock ?? 0),
      rating: String(p.rating ?? 0),
      is_featured: p.is_featured,
      is_trending: p.is_trending,
      is_new: p.is_new,
      is_best_seller: p.is_best_seller,
      is_flash_sale: p.is_flash_sale,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.slug.trim() || !form.price) {
      toast('Name, slug and price are required', 'error');
      return;
    }
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim() || null,
      price: Number(form.price),
      discount: Number(form.discount) || 0,
      category_id: form.category_id || null,
      brand: form.brand.trim() || null,
      images: splitList(form.images),
      sizes: splitList(form.sizes),
      colors: splitList(form.colors),
      stock: Number(form.stock) || 0,
      rating: Number(form.rating) || 0,
      is_featured: form.is_featured,
      is_trending: form.is_trending,
      is_new: form.is_new,
      is_best_seller: form.is_best_seller,
      is_flash_sale: form.is_flash_sale,
    };

    const { error } = editing
      ? await supabase.from('products').update(payload).eq('id', editing.id)
      : await supabase.from('products').insert(payload);

    setSaving(false);
    if (error) {
      toast(error.message, 'error');
      return;
    }
    toast(editing ? 'Product updated' : 'Product created', 'success');
    setModalOpen(false);
    loadProducts();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const { error } = await supabase.from('products').delete().eq('id', deleteTarget.id);
    setDeleting(false);
    if (error) {
      toast(error.message, 'error');
      return;
    }
    toast('Product deleted', 'success');
    setDeleteTarget(null);
    loadProducts();
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Products"
        description="Create, edit and manage your product catalog."
        action={
          <button className="btn-primary" onClick={openAdd}>
            <Plus className="h-4 w-4" /> Add Product
          </button>
        }
      />

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          className="input pl-10"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <TableWrap>
          <thead>
            <tr>
              <Th>Product</Th>
              <Th>Price</Th>
              <Th>Stock</Th>
              <Th>Category</Th>
              <Th>Brand</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            <RowSkeleton cols={6} />
          </tbody>
        </TableWrap>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title={search ? 'No matching products' : 'No products yet'}
          message={search ? 'Try a different search term.' : 'Add your first product to get started.'}
          action={
            !search && (
              <button className="btn-primary" onClick={openAdd}>
                <Plus className="h-4 w-4" /> Add Product
              </button>
            )
          }
        />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <Th>Product</Th>
              <Th>Price</Th>
              <Th>Stock</Th>
              <Th>Category</Th>
              <Th>Brand</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="transition hover:bg-gray-50 dark:hover:bg-neutral-800/40">
                <Td>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-neutral-800">
                      {p.images?.[0] ? (
                        <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <ImageOff className="h-4 w-4 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{p.name}</p>
                      <p className="truncate text-xs text-gray-400 dark:text-neutral-500">{p.slug}</p>
                    </div>
                  </div>
                </Td>
                <Td className="whitespace-nowrap font-semibold">{formatPrice(Number(p.price))}</Td>
                <Td>
                  <span
                    className={`badge ${
                      p.stock < 10
                        ? 'bg-warning-100 text-warning-700 dark:bg-warning-500/15 dark:text-warning-400'
                        : 'bg-gray-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'
                    }`}
                  >
                    {p.stock}
                  </span>
                </Td>
                <Td className="text-gray-600 dark:text-neutral-300">{p.category?.name ?? '—'}</Td>
                <Td className="text-gray-600 dark:text-neutral-300">{p.brand ?? '—'}</Td>
                <Td>
                  <div className="flex justify-end gap-1">
                    <button
                      onClick={() => openEdit(p)}
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-500/10"
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(p)}
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/10"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}

      {/* Add / Edit modal */}
      <Modal
        open={modalOpen}
        title={editing ? 'Edit Product' : 'Add Product'}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name *">
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Wireless Headphones"
                required
              />
            </Field>
            <Field label="Slug *">
              <input
                className="input"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="wireless-headphones"
                required
              />
            </Field>
          </div>

          <Field label="Description">
            <textarea
              className="input min-h-[90px] resize-y"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short product description..."
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Price *">
              <input
                type="number"
                step="0.01"
                min="0"
                className="input"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="99.99"
                required
              />
            </Field>
            <Field label="Discount (%)">
              <input
                type="number"
                step="1"
                min="0"
                max="100"
                className="input"
                value={form.discount}
                onChange={(e) => setForm({ ...form, discount: e.target.value })}
                placeholder="0"
              />
            </Field>
            <Field label="Stock">
              <input
                type="number"
                min="0"
                className="input"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                placeholder="0"
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category">
              <select
                className="input"
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              >
                <option value="">— None —</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Brand">
              <input
                className="input"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                placeholder="Acme"
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Images (comma-separated URLs)">
              <input
                className="input"
                value={form.images}
                onChange={(e) => setForm({ ...form, images: e.target.value })}
                placeholder="https://..., https://..."
              />
            </Field>
            <Field label="Rating (0-5)">
              <input
                type="number"
                step="0.1"
                min="0"
                max="5"
                className="input"
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: e.target.value })}
                placeholder="4.5"
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Sizes (comma-separated)">
              <input
                className="input"
                value={form.sizes}
                onChange={(e) => setForm({ ...form, sizes: e.target.value })}
                placeholder="S, M, L, XL"
              />
            </Field>
            <Field label="Colors (comma-separated)">
              <input
                className="input"
                value={form.colors}
                onChange={(e) => setForm({ ...form, colors: e.target.value })}
                placeholder="Black, White, Red"
              />
            </Field>
          </div>

          <div>
            <p className="label">Flags</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <Checkbox label="Featured" checked={form.is_featured} onChange={(v) => setForm({ ...form, is_featured: v })} />
              <Checkbox label="Trending" checked={form.is_trending} onChange={(v) => setForm({ ...form, is_trending: v })} />
              <Checkbox label="New" checked={form.is_new} onChange={(v) => setForm({ ...form, is_new: v })} />
              <Checkbox label="Best Seller" checked={form.is_best_seller} onChange={(v) => setForm({ ...form, is_best_seller: v })} />
              <Checkbox label="Flash Sale" checked={form.is_flash_sale} onChange={(v) => setForm({ ...form, is_flash_sale: v })} />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-200 dark:border-neutral-800 pt-4">
            <button type="button" className="btn-outline" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {editing ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete product?"
        message={`This will permanently delete "${deleteTarget?.name ?? ''}". This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  );
}

/* ================================================================== */
/*  CATEGORIES TAB                                                     */
/* ================================================================== */

interface CategoryFormState {
  name: string;
  slug: string;
  description: string;
  image: string;
  is_featured: boolean;
}

const EMPTY_CATEGORY_FORM: CategoryFormState = {
  name: '',
  slug: '',
  description: '',
  image: '',
  is_featured: false,
};

function CategoriesTab() {
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryFormState>(EMPTY_CATEGORY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    setLoading(true);
    const { data, error } = await supabase.from('categories').select('*').order('created_at', { ascending: false });
    if (error) toast(error.message, 'error');
    else setCategories((data ?? []) as Category[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function openAdd() {
    setEditing(null);
    setForm(EMPTY_CATEGORY_FORM);
    setModalOpen(true);
  }

  function openEdit(c: Category) {
    setEditing(c);
    setForm({
      name: c.name,
      slug: c.slug,
      description: c.description ?? '',
      image: c.image ?? '',
      is_featured: c.is_featured,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.slug.trim()) {
      toast('Name and slug are required', 'error');
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim() || null,
      image: form.image.trim() || null,
      is_featured: form.is_featured,
    };
    const { error } = editing
      ? await supabase.from('categories').update(payload).eq('id', editing.id)
      : await supabase.from('categories').insert(payload);
    setSaving(false);
    if (error) {
      toast(error.message, 'error');
      return;
    }
    toast(editing ? 'Category updated' : 'Category created', 'success');
    setModalOpen(false);
    load();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const { error } = await supabase.from('categories').delete().eq('id', deleteTarget.id);
    setDeleting(false);
    if (error) {
      toast(error.message, 'error');
      return;
    }
    toast('Category deleted', 'success');
    setDeleteTarget(null);
    load();
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Categories"
        description="Organize products into categories."
        action={
          <button className="btn-primary" onClick={openAdd}>
            <Plus className="h-4 w-4" /> Add Category
          </button>
        }
      />

      {loading ? (
        <TableWrap>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Slug</Th>
              <Th>Description</Th>
              <Th>Featured</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            <RowSkeleton cols={5} />
          </tbody>
        </TableWrap>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={FolderTree}
          title="No categories yet"
          message="Create your first category to organize products."
          action={
            <button className="btn-primary" onClick={openAdd}>
              <Plus className="h-4 w-4" /> Add Category
            </button>
          }
        />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <Th>Name</Th>
              <Th>Slug</Th>
              <Th>Description</Th>
              <Th>Featured</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id} className="transition hover:bg-gray-50 dark:hover:bg-neutral-800/40">
                <Td>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-neutral-800">
                      {c.image ? (
                        <img src={c.image} alt={c.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <ImageOff className="h-4 w-4 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <span className="font-medium">{c.name}</span>
                  </div>
                </Td>
                <Td className="font-mono text-xs text-gray-500 dark:text-neutral-400">{c.slug}</Td>
                <Td className="max-w-xs truncate text-gray-600 dark:text-neutral-300">{c.description ?? '—'}</Td>
                <Td>
                  {c.is_featured ? (
                    <span className="badge bg-success-100 text-success-700 dark:bg-success-500/15 dark:text-success-400">
                      Yes
                    </span>
                  ) : (
                    <span className="badge bg-gray-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">No</span>
                  )}
                </Td>
                <Td>
                  <div className="flex justify-end gap-1">
                    <button
                      onClick={() => openEdit(c)}
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-500/10"
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(c)}
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/10"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}

      <Modal open={modalOpen} title={editing ? 'Edit Category' : 'Add Category'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name *">
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Electronics"
                required
              />
            </Field>
            <Field label="Slug *">
              <input
                className="input"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="electronics"
                required
              />
            </Field>
          </div>
          <Field label="Description">
            <textarea
              className="input min-h-[80px] resize-y"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Category description..."
            />
          </Field>
          <Field label="Image URL">
            <input
              className="input"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="https://..."
            />
          </Field>
          <Checkbox label="Featured category" checked={form.is_featured} onChange={(v) => setForm({ ...form, is_featured: v })} />
          <div className="flex justify-end gap-3 border-t border-gray-200 dark:border-neutral-800 pt-4">
            <button type="button" className="btn-outline" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {editing ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete category?"
        message={`This will permanently delete "${deleteTarget?.name ?? ''}". Products in this category will be uncategorized.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  );
}

/* ================================================================== */
/*  ORDERS TAB                                                         */
/* ================================================================== */

type OrderRow = Order & { email?: string | null };

function OrdersTab() {
  const { toast } = useToast();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | Order['status']>('all');

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select('id, user_id, order_number, status, total, created_at, updated_at, profiles!inner(email)')
      .order('created_at', { ascending: false });
    if (error) {
      toast(error.message, 'error');
      setOrders([]);
    } else {
      const mapped = (data ?? []).map((o: any) => ({
        id: o.id,
        user_id: o.user_id,
        order_number: o.order_number,
        status: o.status,
        subtotal: 0,
        discount: 0,
        tax: 0,
        shipping: 0,
        total: Number(o.total),
        coupon_code: null,
        payment_method: '',
        shipping_address: null,
        billing_address: null,
        created_at: o.created_at,
        updated_at: o.updated_at,
        email: o.profiles?.email ?? null,
      })) as OrderRow[];
      setOrders(mapped);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleStatusChange(order: OrderRow, newStatus: Order['status']) {
    if (newStatus === order.status) return;
    setUpdatingId(order.id);
    const { error } = await supabase.from('orders').update({ status: newStatus, updated_at: new Date().toISOString() }).eq('id', order.id);
    setUpdatingId(null);
    if (error) {
      toast(error.message, 'error');
      return;
    }
    toast(`Order ${order.order_number} marked as ${newStatus}`, 'success');
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: newStatus } : o)));
  }

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-6">
      <SectionHeader title="Orders" description="View and update the status of customer orders." />

      {/* Filter chips */}
      <div className="flex flex-wrap gap-2">
        <FilterChip active={filter === 'all'} onClick={() => setFilter('all')} label="All" />
        {ORDER_STATUSES.map((s) => (
          <FilterChip key={s} active={filter === s} onClick={() => setFilter(s)} label={s} />
        ))}
      </div>

      {loading ? (
        <TableWrap>
          <thead>
            <tr>
              <Th>Order #</Th>
              <Th>Date</Th>
              <Th>Customer</Th>
              <Th>Status</Th>
              <Th className="text-right">Total</Th>
            </tr>
          </thead>
          <tbody>
            <RowSkeleton cols={5} />
          </tbody>
        </TableWrap>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title={filter === 'all' ? 'No orders yet' : `No ${filter} orders`}
          message={filter === 'all' ? 'Orders will appear here once customers start checking out.' : 'Try a different filter.'}
        />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <Th>Order #</Th>
              <Th>Date</Th>
              <Th>Customer</Th>
              <Th>Status</Th>
              <Th className="text-right">Total</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.id} className="transition hover:bg-gray-50 dark:hover:bg-neutral-800/40">
                <Td className="font-mono text-xs">{o.order_number}</Td>
                <Td className="whitespace-nowrap text-gray-500 dark:text-neutral-400">{formatDate(o.created_at)}</Td>
                <Td className="max-w-[220px] truncate">{o.email ?? '—'}</Td>
                <Td>
                  <div className="relative inline-block">
                    <select
                      value={o.status}
                      onChange={(e) => handleStatusChange(o, e.target.value as Order['status'])}
                      disabled={updatingId === o.id}
                      className={`appearance-none rounded-full border-0 py-1 pl-3 pr-8 text-xs font-semibold capitalize focus:outline-none focus:ring-2 focus:ring-primary-500/40 ${STATUS_STYLES[o.status]}`}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s} className="bg-white text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100">
                          {s}
                        </option>
                      ))}
                    </select>
                    {updatingId === o.id ? (
                      <Loader2 className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 animate-spin" />
                    ) : (
                      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2" />
                    )}
                  </div>
                </Td>
                <Td className="text-right font-semibold">{formatPrice(o.total)}</Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}
    </div>
  );
}

function FilterChip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`badge cursor-pointer capitalize px-3 py-1.5 transition ${
        active
          ? 'bg-primary-600 text-white'
          : 'bg-gray-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300 hover:bg-gray-200 dark:hover:bg-neutral-700'
      }`}
    >
      {label}
    </button>
  );
}

/* ================================================================== */
/*  USERS TAB                                                          */
/* ================================================================== */

function UsersTab() {
  const { toast } = useToast();
  const { profile: currentProfile } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, phone, avatar_url, is_admin, created_at')
      .order('created_at', { ascending: false });
    if (error) toast(error.message, 'error');
    else setUsers((data ?? []) as UserProfile[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleAdmin(u: UserProfile) {
    setTogglingId(u.id);
    const { error } = await supabase
      .from('profiles')
      .update({ is_admin: !u.is_admin, updated_at: new Date().toISOString() })
      .eq('id', u.id);
    setTogglingId(null);
    if (error) {
      toast(error.message, 'error');
      return;
    }
    toast(`${u.email} is ${!u.is_admin ? 'now an admin' : 'no longer an admin'}`, 'success');
    setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, is_admin: !x.is_admin } : x)));
  }

  return (
    <div className="space-y-6">
      <SectionHeader title="Users" description="Manage customer accounts and admin privileges." />

      {loading ? (
        <TableWrap>
          <thead>
            <tr>
              <Th>Email</Th>
              <Th>Full Name</Th>
              <Th>Phone</Th>
              <Th>Joined</Th>
              <Th>Admin</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            <RowSkeleton cols={6} />
          </tbody>
        </TableWrap>
      ) : users.length === 0 ? (
        <EmptyState icon={Users} title="No users yet" message="Registered users will appear here." />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <Th>Email</Th>
              <Th>Full Name</Th>
              <Th>Phone</Th>
              <Th>Joined</Th>
              <Th>Admin</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="transition hover:bg-gray-50 dark:hover:bg-neutral-800/40">
                <Td className="font-medium">{u.email}</Td>
                <Td className="text-gray-600 dark:text-neutral-300">{u.full_name ?? '—'}</Td>
                <Td className="text-gray-600 dark:text-neutral-300">{u.phone ?? '—'}</Td>
                <Td className="whitespace-nowrap text-gray-500 dark:text-neutral-400">
                  {u.created_at ? formatDate(u.created_at) : '—'}
                </Td>
                <Td>
                  {u.is_admin ? (
                    <span className="badge bg-primary-100 text-primary-700 dark:bg-primary-500/15 dark:text-primary-400">
                      Admin
                    </span>
                  ) : (
                    <span className="badge bg-gray-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
                      Customer
                    </span>
                  )}
                </Td>
                <Td>
                  <div className="flex justify-end">
                    <button
                      onClick={() => toggleAdmin(u)}
                      disabled={togglingId === u.id || u.id === currentProfile?.id}
                      className="btn-outline px-3 py-1.5 text-xs"
                      title={u.id === currentProfile?.id ? 'You cannot change your own role' : ''}
                    >
                      {togglingId === u.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : u.is_admin ? (
                        'Remove Admin'
                      ) : (
                        'Make Admin'
                      )}
                    </button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}
    </div>
  );
}

/* ================================================================== */
/*  COUPONS TAB                                                        */
/* ================================================================== */

interface CouponFormState {
  code: string;
  description: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: string;
  min_order: string;
  valid_until: string;
  is_active: boolean;
}

const EMPTY_COUPON_FORM: CouponFormState = {
  code: '',
  description: '',
  discount_type: 'percentage',
  discount_value: '',
  min_order: '0',
  valid_until: '',
  is_active: true,
};

function CouponsTab() {
  const { toast } = useToast();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [form, setForm] = useState<CouponFormState>(EMPTY_COUPON_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Coupon | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    setLoading(true);
    const { data, error } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
    if (error) toast(error.message, 'error');
    else setCoupons((data ?? []) as Coupon[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function openAdd() {
    setEditing(null);
    setForm(EMPTY_COUPON_FORM);
    setModalOpen(true);
  }

  function openEdit(c: Coupon) {
    setEditing(c);
    setForm({
      code: c.code,
      description: c.description ?? '',
      discount_type: c.discount_type,
      discount_value: String(c.discount_value),
      min_order: String(c.min_order ?? 0),
      valid_until: c.valid_until ? c.valid_until.slice(0, 10) : '',
      is_active: c.is_active,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.code.trim() || !form.discount_value) {
      toast('Code and discount value are required', 'error');
      return;
    }
    setSaving(true);
    const payload = {
      code: form.code.trim().toUpperCase(),
      description: form.description.trim() || null,
      discount_type: form.discount_type,
      discount_value: Number(form.discount_value),
      min_order: Number(form.min_order) || 0,
      valid_until: form.valid_until ? new Date(form.valid_until).toISOString() : null,
      is_active: form.is_active,
    };
    const { error } = editing
      ? await supabase.from('coupons').update(payload).eq('id', editing.id)
      : await supabase.from('coupons').insert(payload);
    setSaving(false);
    if (error) {
      toast(error.message, 'error');
      return;
    }
    toast(editing ? 'Coupon updated' : 'Coupon created', 'success');
    setModalOpen(false);
    load();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const { error } = await supabase.from('coupons').delete().eq('id', deleteTarget.id);
    setDeleting(false);
    if (error) {
      toast(error.message, 'error');
      return;
    }
    toast('Coupon deleted', 'success');
    setDeleteTarget(null);
    load();
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Coupons"
        description="Create and manage discount codes."
        action={
          <button className="btn-primary" onClick={openAdd}>
            <Plus className="h-4 w-4" /> Add Coupon
          </button>
        }
      />

      {loading ? (
        <TableWrap>
          <thead>
            <tr>
              <Th>Code</Th>
              <Th>Type</Th>
              <Th>Value</Th>
              <Th>Min Order</Th>
              <Th>Active</Th>
              <Th>Valid Until</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            <RowSkeleton cols={7} />
          </tbody>
        </TableWrap>
      ) : coupons.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No coupons yet"
          message="Create your first discount code to offer promotions."
          action={
            <button className="btn-primary" onClick={openAdd}>
              <Plus className="h-4 w-4" /> Add Coupon
            </button>
          }
        />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <Th>Code</Th>
              <Th>Type</Th>
              <Th>Value</Th>
              <Th>Min Order</Th>
              <Th>Active</Th>
              <Th>Valid Until</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.id} className="transition hover:bg-gray-50 dark:hover:bg-neutral-800/40">
                <Td>
                  <span className="font-mono font-semibold">{c.code}</span>
                  {c.description && (
                    <p className="mt-0.5 max-w-[200px] truncate text-xs text-gray-400 dark:text-neutral-500">
                      {c.description}
                    </p>
                  )}
                </Td>
                <Td className="capitalize text-gray-600 dark:text-neutral-300">{c.discount_type}</Td>
                <Td className="font-semibold">
                  {c.discount_type === 'percentage' ? `${c.discount_value}%` : formatPrice(Number(c.discount_value))}
                </Td>
                <Td className="text-gray-600 dark:text-neutral-300">{formatPrice(Number(c.min_order ?? 0))}</Td>
                <Td>
                  {c.is_active ? (
                    <span className="badge bg-success-100 text-success-700 dark:bg-success-500/15 dark:text-success-400">
                      Active
                    </span>
                  ) : (
                    <span className="badge bg-gray-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
                      Inactive
                    </span>
                  )}
                </Td>
                <Td className="whitespace-nowrap text-gray-500 dark:text-neutral-400">
                  {c.valid_until ? formatDate(c.valid_until) : 'No expiry'}
                </Td>
                <Td>
                  <div className="flex justify-end gap-1">
                    <button
                      onClick={() => openEdit(c)}
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-500/10"
                      aria-label="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(c)}
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/10"
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}

      <Modal open={modalOpen} title={editing ? 'Edit Coupon' : 'Add Coupon'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Code *">
              <input
                className="input uppercase"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="SUMMER20"
                required
              />
            </Field>
            <Field label="Discount Type">
              <select
                className="input"
                value={form.discount_type}
                onChange={(e) =>
                  setForm({ ...form, discount_type: e.target.value as 'percentage' | 'fixed' })
                }
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed amount ($)</option>
              </select>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Discount Value *">
              <input
                type="number"
                step="0.01"
                min="0"
                className="input"
                value={form.discount_value}
                onChange={(e) => setForm({ ...form, discount_value: e.target.value })}
                placeholder={form.discount_type === 'percentage' ? '20' : '15.00'}
                required
              />
            </Field>
            <Field label="Minimum Order ($)">
              <input
                type="number"
                step="0.01"
                min="0"
                className="input"
                value={form.min_order}
                onChange={(e) => setForm({ ...form, min_order: e.target.value })}
                placeholder="0"
              />
            </Field>
          </div>

          <Field label="Description">
            <input
              className="input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Summer sale - 20% off"
            />
          </Field>

          <Field label="Valid Until">
            <input
              type="date"
              className="input"
              value={form.valid_until}
              onChange={(e) => setForm({ ...form, valid_until: e.target.value })}
            />
          </Field>

          <Checkbox label="Active" checked={form.is_active} onChange={(v) => setForm({ ...form, is_active: v })} />

          <div className="flex justify-end gap-3 border-t border-gray-200 dark:border-neutral-800 pt-4">
            <button type="button" className="btn-outline" onClick={() => setModalOpen(false)} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {editing ? 'Save Changes' : 'Create Coupon'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete coupon?"
        message={`This will permanently delete coupon "${deleteTarget?.code ?? ''}".`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </div>
  );
}
