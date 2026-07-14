import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import type { Product, WishlistItem } from '../types';

interface WishlistContextValue {
  items: Product[];
  loading: boolean;
  toggle: (product: Product) => Promise<void>;
  has: (productId: string) => boolean;
  count: number;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  const loadWishlist = useCallback(async () => {
    if (!user) {
      const stored = localStorage.getItem('guest_wishlist');
      setItems(stored ? JSON.parse(stored) : []);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('wishlist_items')
      .select('*, product:products(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (data) {
      setItems(data.map((w: WishlistItem) => w.product as unknown as Product));
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem('guest_wishlist', JSON.stringify(items));
    }
  }, [items, user]);

  const toggle = async (product: Product) => {
    if (user) {
      const existing = items.find((i) => i.id === product.id);
      if (existing) {
        await supabase.from('wishlist_items').delete().eq('user_id', user.id).eq('product_id', product.id);
        setItems((prev) => prev.filter((i) => i.id !== product.id));
      } else {
        await supabase.from('wishlist_items').insert({ user_id: user.id, product_id: product.id });
        setItems((prev) => [...prev, product]);
      }
    } else {
      setItems((prev) => {
        const existing = prev.find((i) => i.id === product.id);
        if (existing) return prev.filter((i) => i.id !== product.id);
        return [...prev, product];
      });
    }
  };

  const has = (productId: string) => items.some((i) => i.id === productId);

  return (
    <WishlistContext.Provider value={{ items, loading, toggle, has, count: items.length }}>
      {children}
    </WishlistContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
