import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Product, Category, Review } from '../types';

export function useProducts(filters?: {
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStock?: boolean;
  search?: string;
  sort?: 'price-asc' | 'price-desc' | 'rating' | 'newest' | 'popularity';
  limit?: number;
  flags?: string[];
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      setLoading(true);
      let query = supabase.from('products').select('*');

      if (filters?.category && filters.category !== 'all') {
        const { data: cat } = await supabase
          .from('categories')
          .select('id')
          .eq('slug', filters.category)
          .maybeSingle();
        if (cat) query = query.eq('category_id', cat.id);
      }

      if (filters?.brand && filters.brand !== 'all') {
        query = query.eq('brand', filters.brand);
      }

      if (filters?.minPrice != null) query = query.gte('price', filters.minPrice);
      if (filters?.maxPrice != null) query = query.lte('price', filters.maxPrice);
      if (filters?.minRating != null) query = query.gte('rating', filters.minRating);
      if (filters?.inStock) query = query.gt('stock', 0);

      if (filters?.search) {
        query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%,brand.ilike.%${filters.search}%`);
      }

      if (filters?.flags) {
        for (const flag of filters.flags) {
          query = query.eq(flag, true);
        }
      }

      switch (filters?.sort) {
        case 'price-asc':
          query = query.order('price', { ascending: true });
          break;
        case 'price-desc':
          query = query.order('price', { ascending: false });
          break;
        case 'rating':
          query = query.order('rating', { ascending: false });
          break;
        case 'popularity':
          query = query.order('reviews_count', { ascending: false });
          break;
        case 'newest':
        default:
          query = query.order('created_at', { ascending: false });
          break;
      }

      if (filters?.limit) query = query.limit(filters.limit);

      const { data } = await query;
      setProducts(data ?? []);
      setLoading(false);
    }
    fetch();
  }, [
    filters?.category,
    filters?.brand,
    filters?.minPrice,
    filters?.maxPrice,
    filters?.minRating,
    filters?.inStock,
    filters?.search,
    filters?.sort,
    filters?.limit,
    JSON.stringify(filters?.flags),
  ]);

  return { products, loading };
}

export function useProduct(slug: string) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      setLoading(true);
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();
      setProduct(data as Product | null);
      setLoading(false);
    }
    fetch();
  }, [slug]);

  return { product, loading };
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      const { data } = await supabase.from('categories').select('*').order('name');
      setCategories(data ?? []);
      setLoading(false);
    }
    fetch();
  }, []);

  return { categories, loading };
}

export function useBrands() {
  const [brands, setBrands] = useState<string[]>([]);

  useEffect(() => {
    async function fetch() {
      const { data } = await supabase.from('products').select('brand').not('brand', 'is', null);
      if (data) {
        const unique = [...new Set(data.map((d) => d.brand).filter(Boolean))] as string[];
        setBrands(unique);
      }
    }
    fetch();
  }, []);

  return brands;
}

export function useReviews(productId: string) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      const { data } = await supabase
        .from('reviews')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false });
      setReviews(data ?? []);
      setLoading(false);
    }
    fetch();
  }, [productId]);

  return { reviews, loading };
}
