import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SlidersHorizontal,
  X,
  Star,
  Search,
  ChevronDown,
  Check,
  PackageOpen,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import ProductCardSkeleton from '../components/ProductCardSkeleton';
import { useProducts, useCategories, useBrands } from '../hooks/useProducts';
import type { Product } from '../types';

interface ShopProps {
  onQuickView: (product: Product) => void;
}

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Rating' },
  { value: 'popularity', label: 'Popularity' },
];

const RATING_OPTIONS = [4, 3, 2, 1];

const PER_PAGE = 12;

export default function Shop({ onQuickView }: ShopProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);

  // Read filter values from URL search params
  const search = searchParams.get('search') ?? '';
  const category = searchParams.get('category') ?? 'all';
  const brand = searchParams.get('brand') ?? 'all';
  const sort = (searchParams.get('sort') as typeof SORT_OPTIONS[number]['value'] | null) ?? 'newest';
  const minPrice = searchParams.get('minPrice');
  const maxPrice = searchParams.get('maxPrice');
  const minRating = searchParams.get('minRating');
  const inStock = searchParams.get('inStock') === 'true';

  // Local input state for price fields (controlled, synced with URL)
  const [minPriceInput, setMinPriceInput] = useState(minPrice ?? '');
  const [maxPriceInput, setMaxPriceInput] = useState(maxPrice ?? '');

  // Debounced price sync into URL
  const [priceTimer, setPriceTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMinPriceInput(minPrice ?? '');
  }, [minPrice]);

  useEffect(() => {
    setMaxPriceInput(maxPrice ?? '');
  }, [maxPrice]);

  // Fetch categories and brands for filter lists
  const { categories, loading: categoriesLoading } = useCategories();
  const brands = useBrands();

  // Build the filters object for the hook
  const filters = useMemo(
    () => ({
      category,
      brand,
      minPrice: minPrice != null && minPrice !== '' ? Number(minPrice) : undefined,
      maxPrice: maxPrice != null && maxPrice !== '' ? Number(maxPrice) : undefined,
      minRating: minRating != null && minRating !== '' ? Number(minRating) : undefined,
      inStock: inStock ? true : undefined,
      search: search || undefined,
      sort: sort as 'price-asc' | 'price-desc' | 'rating' | 'newest' | 'popularity',
    }),
    [category, brand, minPrice, maxPrice, minRating, inStock, search, sort],
  );

  const { products, loading } = useProducts(filters);

  // Reset to first page whenever result set / filters change
  useEffect(() => {
    setPage(1);
  }, [category, brand, minPrice, maxPrice, minRating, inStock, search, sort]);

  // Pagination (client-side)
  const totalPages = Math.max(1, Math.ceil(products.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paginatedProducts = useMemo(
    () => products.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE),
    [products, currentPage],
  );

  // Count active filters for the badge
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (category !== 'all') count++;
    if (brand !== 'all') count++;
    if (minPrice != null && minPrice !== '') count++;
    if (maxPrice != null && maxPrice !== '') count++;
    if (minRating != null && minRating !== '') count++;
    if (inStock) count++;
    if (search) count++;
    return count;
  }, [category, brand, minPrice, maxPrice, minRating, inStock, search]);

  // Helpers to update URL params in real time
  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (value === null || value === '' || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const handlePriceChange = (which: 'min' | 'max', value: string) => {
    if (which === 'min') setMinPriceInput(value);
    else setMaxPriceInput(value);

    if (priceTimer) clearTimeout(priceTimer);
    const timer = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      const val = which === 'min' ? value : minPriceInput;
      const otherVal = which === 'max' ? value : maxPriceInput;
      if (which === 'min') {
        if (value === '') next.delete('minPrice');
        else next.set('minPrice', value);
      } else {
        if (value === '') next.delete('maxPrice');
        else next.set('maxPrice', value);
      }
      void val;
      void otherVal;
      setSearchParams(next, { replace: true });
    }, 500);
    setPriceTimer(timer);
  };

  const clearFilters = () => {
    setSearchParams({}, { replace: true });
    setMinPriceInput('');
    setMaxPriceInput('');
  };

  const goToPage = (p: number) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // The filter sidebar content, shared between desktop and mobile drawer
  const FilterContent = () => (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h3 className="label mb-2">Category</h3>
        <div className="space-y-1.5">
          <button
            onClick={() => updateParam('category', 'all')}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition hover:bg-gray-100 dark:hover:bg-neutral-800"
          >
            <span className={category === 'all' ? 'font-semibold text-primary-600 dark:text-primary-400' : 'text-neutral-700 dark:text-neutral-300'}>
              All Categories
            </span>
            {category === 'all' && <Check className="h-4 w-4 text-primary-600 dark:text-primary-400" />}
          </button>
          {categoriesLoading ? (
            <div className="space-y-1.5 px-2.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-4 skeleton rounded" />
              ))}
            </div>
          ) : (
            categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => updateParam('category', cat.slug)}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition hover:bg-gray-100 dark:hover:bg-neutral-800"
              >
                <span className={category === cat.slug ? 'font-semibold text-primary-600 dark:text-primary-400' : 'text-neutral-700 dark:text-neutral-300'}>
                  {cat.name}
                </span>
                {category === cat.slug && <Check className="h-4 w-4 text-primary-600 dark:text-primary-400" />}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Brand */}
      <div>
        <h3 className="label mb-2">Brand</h3>
        <div className="space-y-1.5">
          <button
            onClick={() => updateParam('brand', 'all')}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition hover:bg-gray-100 dark:hover:bg-neutral-800"
          >
            <span className={brand === 'all' ? 'font-semibold text-primary-600 dark:text-primary-400' : 'text-neutral-700 dark:text-neutral-300'}>
              All Brands
            </span>
            {brand === 'all' && <Check className="h-4 w-4 text-primary-600 dark:text-primary-400" />}
          </button>
          {brands.length === 0
            ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-4 skeleton rounded mx-2.5" />)
            : brands.map((b) => (
                <button
                  key={b}
                  onClick={() => updateParam('brand', b)}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition hover:bg-gray-100 dark:hover:bg-neutral-800"
                >
                  <span className={brand === b ? 'font-semibold text-primary-600 dark:text-primary-400' : 'text-neutral-700 dark:text-neutral-300'}>
                    {b}
                  </span>
                  {brand === b && <Check className="h-4 w-4 text-primary-600 dark:text-primary-400" />}
                </button>
              ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="label mb-2">Price Range</h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min"
            value={minPriceInput}
            onChange={(e) => handlePriceChange('min', e.target.value)}
            className="input py-2"
            aria-label="Minimum price"
          />
          <span className="text-neutral-400">—</span>
          <input
            type="number"
            min={0}
            placeholder="Max"
            value={maxPriceInput}
            onChange={(e) => handlePriceChange('max', e.target.value)}
            className="input py-2"
            aria-label="Maximum price"
          />
        </div>
      </div>

      {/* Rating */}
      <div>
        <h3 className="label mb-2">Minimum Rating</h3>
        <div className="space-y-1.5">
          <button
            onClick={() => updateParam('minRating', null)}
            className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition hover:bg-gray-100 dark:hover:bg-neutral-800"
          >
            <span className={minRating == null ? 'font-semibold text-primary-600 dark:text-primary-400' : 'text-neutral-700 dark:text-neutral-300'}>
              Any rating
            </span>
            {minRating == null && <Check className="h-4 w-4 text-primary-600 dark:text-primary-400" />}
          </button>
          {RATING_OPTIONS.map((r) => (
            <button
              key={r}
              onClick={() => updateParam('minRating', String(r))}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition hover:bg-gray-100 dark:hover:bg-neutral-800"
            >
              <span className="flex items-center gap-1">
                <span className={minRating === String(r) ? 'font-semibold text-primary-600 dark:text-primary-400' : 'text-neutral-700 dark:text-neutral-300'}>
                  {r}★ & up
                </span>
              </span>
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star
                    key={s}
                    className={`h-3 w-3 ${s < r ? 'fill-warning-400 text-warning-400' : 'text-gray-300 dark:text-neutral-700'}`}
                  />
                ))}
                {minRating === String(r) && <Check className="ml-1 h-4 w-4 text-primary-600 dark:text-primary-400" />}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div>
        <h3 className="label mb-2">Availability</h3>
        <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition hover:bg-gray-100 dark:hover:bg-neutral-800">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : null)}
            className="h-4 w-4 rounded border-gray-300 dark:border-neutral-700 text-primary-600 focus:ring-primary-500/50"
          />
          <span className="text-neutral-700 dark:text-neutral-300">In stock only</span>
        </label>
      </div>

      {/* Clear Filters */}
      {activeFilterCount > 0 && (
        <button onClick={clearFilters} className="btn-outline w-full py-2.5">
          <X className="h-4 w-4" /> Clear Filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="container-page py-8 md:py-12">
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold">Shop</h1>
        <p className="mt-1 text-gray-500 dark:text-neutral-400">
          Discover {loading ? '…' : products.length} {products.length === 1 ? 'product' : 'products'}
          {search ? ` for "${search}"` : ''}
        </p>
      </div>

      {/* Toolbar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => setMobileFiltersOpen(true)}
          className="btn-outline py-2.5 lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeFilterCount > 0 && (
            <span className="badge bg-primary-600 text-white">{activeFilterCount}</span>
          )}
        </button>

        {/* Desktop search */}
        <div className="relative hidden md:block w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search products…"
            value={search}
            onChange={(e) => updateParam('search', e.target.value || null)}
            className="input py-2 pl-9"
          />
          {search && (
            <button
              onClick={() => updateParam('search', null)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-neutral-700 dark:hover:text-neutral-200"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Sort dropdown */}
        <div className="relative ml-auto">
          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="input appearance-none pr-9 py-2.5 cursor-pointer"
            aria-label="Sort products"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        </div>
      </div>

      <div className="flex gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-24">
            <div className="card p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">Filters</h2>
                {activeFilterCount > 0 && (
                  <span className="badge bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
                    {activeFilterCount} active
                  </span>
                )}
              </div>
              <FilterContent />
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1 min-w-0">
          {/* Active filter chips */}
          {activeFilterCount > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {category !== 'all' && (
                <FilterChip label={`Category: ${categories.find((c) => c.slug === category)?.name ?? category}`} onClear={() => updateParam('category', null)} />
              )}
              {brand !== 'all' && (
                <FilterChip label={`Brand: ${brand}`} onClear={() => updateParam('brand', null)} />
              )}
              {minPrice && minPrice !== '' && (
                <FilterChip label={`Min: $${minPrice}`} onClear={() => updateParam('minPrice', null)} />
              )}
              {maxPrice && maxPrice !== '' && (
                <FilterChip label={`Max: $${maxPrice}`} onClear={() => updateParam('maxPrice', null)} />
              )}
              {minRating && minRating !== '' && (
                <FilterChip label={`${minRating}★ & up`} onClear={() => updateParam('minRating', null)} />
              )}
              {inStock && (
                <FilterChip label="In stock only" onClear={() => updateParam('inStock', null)} />
              )}
              {search && (
                <FilterChip label={`"${search}"`} onClear={() => updateParam('search', null)} />
              )}
              <button onClick={clearFilters} className="text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline">
                Clear all
              </button>
            </div>
          )}

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: PER_PAGE }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : paginatedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <PackageOpen className="h-16 w-16 text-gray-300 dark:text-neutral-700 mb-4" />
              <h3 className="font-display text-xl font-semibold">No products found</h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-neutral-400 max-w-sm">
                Try adjusting your filters or search terms to find what you're looking for.
              </p>
              {activeFilterCount > 0 && (
                <button onClick={clearFilters} className="btn-primary mt-5 py-2.5">
                  Clear all filters
                </button>
              )}
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4"
            >
              <AnimatePresence mode="popLayout">
                {paginatedProducts.map((product) => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.25 }}
                  >
                    <ProductCard product={product} onQuickView={onQuickView} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {/* Pagination */}
          {!loading && products.length > PER_PAGE && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="btn-outline px-3 py-2 disabled:opacity-40"
                aria-label="Previous page"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              {Array.from({ length: totalPages }).map((_, i) => {
                const p = i + 1;
                // Show first, last, current, and neighbors; collapse the rest
                if (
                  p === 1 ||
                  p === totalPages ||
                  Math.abs(p - currentPage) <= 1
                ) {
                  return (
                    <button
                      key={p}
                      onClick={() => goToPage(p)}
                      className={
                        p === currentPage
                          ? 'btn-primary px-4 py-2'
                          : 'btn-outline px-4 py-2'
                      }
                    >
                      {p}
                    </button>
                  );
                }
                if (p === currentPage - 2 || p === currentPage + 2) {
                  return (
                    <span key={p} className="px-2 text-neutral-400">
                      …
                    </span>
                  );
                }
                return null;
              })}
              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="btn-outline px-3 py-2 disabled:opacity-40"
                aria-label="Next page"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Result count footer */}
          {!loading && products.length > 0 && (
            <p className="mt-6 text-center text-sm text-gray-500 dark:text-neutral-400">
              Showing {(currentPage - 1) * PER_PAGE + 1}–{Math.min(currentPage * PER_PAGE, products.length)} of {products.length} results
            </p>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.3, ease: 'easeOut' }}
              className="fixed inset-y-0 left-0 z-50 w-[85%] max-w-sm overflow-y-auto bg-white dark:bg-neutral-950 p-5 shadow-2xl lg:hidden"
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold">Filters</h2>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="rounded-lg p-1.5 text-neutral-500 hover:bg-gray-100 dark:hover:bg-neutral-800"
                  aria-label="Close filters"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Mobile search */}
              <div className="relative mb-5">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products…"
                  value={search}
                  onChange={(e) => updateParam('search', e.target.value || null)}
                  className="input py-2 pl-9"
                />
              </div>

              <FilterContent />

              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="btn-primary mt-6 w-full py-2.5"
              >
                Show {products.length} results
              </button>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// Small chip component for active filters
function FilterChip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="badge border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 gap-1 py-1 pl-2.5 pr-1.5">
      {label}
      <button
        onClick={onClear}
        className="rounded-full p-0.5 text-gray-400 hover:bg-gray-200 dark:hover:bg-neutral-700 hover:text-neutral-700 dark:hover:text-neutral-200"
        aria-label={`Remove filter ${label}`}
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
