import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import type { CartItem, Product, Coupon } from '../types';

export interface LocalCartItem {
  product: Product;
  quantity: number;
  size: string | null;
  color: string | null;
  saved_for_later: boolean;
}

interface CartContextValue {
  items: LocalCartItem[];
  loading: boolean;
  coupon: Coupon | null;
  addItem: (product: Product, quantity?: number, size?: string, color?: string) => Promise<void>;
  removeItem: (productId: string, size?: string | null, color?: string | null) => Promise<void>;
  updateQuantity: (productId: string, quantity: number, size?: string | null, color?: string | null) => Promise<void>;
  saveForLater: (productId: string, size?: string | null, color?: string | null) => Promise<void>;
  moveToCart: (productId: string, size?: string | null, color?: string | null) => Promise<void>;
  clearCart: () => Promise<void>;
  applyCoupon: (code: string) => Promise<{ error: string | null }>;
  removeCoupon: () => void;
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
  itemCount: number;
  savedItems: LocalCartItem[];
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

const TAX_RATE = 0.08;
const SHIPPING_THRESHOLD = 100;
const SHIPPING_COST = 9.99;

function itemKey(productId: string, size?: string | null, color?: string | null) {
  return `${productId}__${size ?? ''}__${color ?? ''}`;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<LocalCartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [coupon, setCoupon] = useState<Coupon | null>(null);

  const loadCart = useCallback(async () => {
    if (!user) {
      // Load from localStorage
      const stored = localStorage.getItem('guest_cart');
      setItems(stored ? JSON.parse(stored) : []);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('cart_items')
      .select('*, product:products(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (data) {
      setItems(
        data.map((item: CartItem) => ({
          product: item.product as unknown as Product,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
          saved_for_later: item.saved_for_later,
        }))
      );
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  // Persist guest cart
  useEffect(() => {
    if (!user) {
      localStorage.setItem('guest_cart', JSON.stringify(items));
    }
  }, [items, user]);

  const addItem = async (product: Product, quantity = 1, size?: string, color?: string) => {
    const sz = size ?? product.sizes[0] ?? null;
    const cl = color ?? product.colors[0] ?? null;

    if (user) {
      const { data: existing } = await supabase
        .from('cart_items')
        .select('id, quantity')
        .eq('user_id', user.id)
        .eq('product_id', product.id)
        .eq('size', sz)
        .eq('color', cl)
        .maybeSingle();

      if (existing) {
        await supabase.from('cart_items').update({ quantity: existing.quantity + quantity }).eq('id', existing.id);
      } else {
        await supabase.from('cart_items').insert({
          user_id: user.id,
          product_id: product.id,
          quantity,
          size: sz,
          color: cl,
        });
      }
      await loadCart();
    } else {
      setItems((prev) => {
        const key = itemKey(product.id, sz, cl);
        const existing = prev.find((i) => itemKey(i.product.id, i.size, i.color) === key);
        if (existing) {
          return prev.map((i) =>
            itemKey(i.product.id, i.size, i.color) === key
              ? { ...i, quantity: i.quantity + quantity }
              : i
          );
        }
        return [...prev, { product, quantity, size: sz, color: cl, saved_for_later: false }];
      });
    }
  };

  const removeItem = async (productId: string, size?: string | null, color?: string | null) => {
    if (user) {
      await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id)
        .eq('product_id', productId)
        .eq('size', size ?? null)
        .eq('color', color ?? null);
      await loadCart();
    } else {
      setItems((prev) =>
        prev.filter((i) => itemKey(i.product.id, i.size, i.color) !== itemKey(productId, size, color))
      );
    }
  };

  const updateQuantity = async (productId: string, quantity: number, size?: string | null, color?: string | null) => {
    if (quantity < 1) return;
    if (user) {
      await supabase
        .from('cart_items')
        .update({ quantity })
        .eq('user_id', user.id)
        .eq('product_id', productId)
        .eq('size', size ?? null)
        .eq('color', color ?? null);
      await loadCart();
    } else {
      setItems((prev) =>
        prev.map((i) =>
          itemKey(i.product.id, i.size, i.color) === itemKey(productId, size, color)
            ? { ...i, quantity }
            : i
        )
      );
    }
  };

  const saveForLater = async (productId: string, size?: string | null, color?: string | null) => {
    if (user) {
      await supabase
        .from('cart_items')
        .update({ saved_for_later: true })
        .eq('user_id', user.id)
        .eq('product_id', productId)
        .eq('size', size ?? null)
        .eq('color', color ?? null);
      await loadCart();
    } else {
      setItems((prev) =>
        prev.map((i) =>
          itemKey(i.product.id, i.size, i.color) === itemKey(productId, size, color)
            ? { ...i, saved_for_later: true }
            : i
        )
      );
    }
  };

  const moveToCart = async (productId: string, size?: string | null, color?: string | null) => {
    if (user) {
      await supabase
        .from('cart_items')
        .update({ saved_for_later: false })
        .eq('user_id', user.id)
        .eq('product_id', productId)
        .eq('size', size ?? null)
        .eq('color', color ?? null);
      await loadCart();
    } else {
      setItems((prev) =>
        prev.map((i) =>
          itemKey(i.product.id, i.size, i.color) === itemKey(productId, size, color)
            ? { ...i, saved_for_later: false }
            : i
        )
      );
    }
  };

  const clearCart = async () => {
    if (user) {
      await supabase.from('cart_items').delete().eq('user_id', user.id);
    }
    setItems([]);
    setCoupon(null);
  };

  const applyCoupon = async (code: string) => {
    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', code.toUpperCase())
      .eq('is_active', true)
      .maybeSingle();
    if (error || !data) return { error: 'Invalid coupon code' };
    const coupon = data as Coupon;
    if (coupon.valid_until && new Date(coupon.valid_until) < new Date()) {
      return { error: 'This coupon has expired' };
    }
    if (coupon.min_order && subtotal < coupon.min_order) {
      return { error: `Minimum order of $${coupon.min_order} required` };
    }
    setCoupon(coupon);
    return { error: null };
  };

  const removeCoupon = () => setCoupon(null);

  const activeItems = items.filter((i) => !i.saved_for_later);
  const savedItems = items.filter((i) => i.saved_for_later);

  const subtotal = activeItems.reduce(
    (sum, i) => sum + (i.product.price - (i.product.price * i.product.discount) / 100) * i.quantity,
    0
  );

  let discount = 0;
  if (coupon) {
    discount = coupon.discount_type === 'percentage'
      ? (subtotal * coupon.discount_value) / 100
      : coupon.discount_value;
    discount = Math.min(discount, subtotal);
  }

  const taxedAmount = subtotal - discount;
  const tax = taxedAmount * TAX_RATE;
  const shipping = taxedAmount >= SHIPPING_THRESHOLD || taxedAmount === 0 ? 0 : SHIPPING_COST;
  const total = taxedAmount + tax + shipping;
  const itemCount = activeItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items: activeItems,
        loading,
        coupon,
        addItem,
        removeItem,
        updateQuantity,
        saveForLater,
        moveToCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        subtotal,
        discount,
        tax,
        shipping,
        total,
        itemCount,
        savedItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
