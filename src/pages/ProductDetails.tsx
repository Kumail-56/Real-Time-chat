import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Truck,
  ShieldCheck,
  RefreshCw,
  ChevronRight,
  ZoomIn,
  Package,
} from 'lucide-react';
import { useProduct, useProducts, useReviews } from '../hooks/useProducts';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { formatPrice, formatDate } from '../lib/utils';
import ProductCard from '../components/ProductCard';
import ProductCardSkeleton from '../components/ProductCardSkeleton';
import type { Product } from '../types';

type Tab = 'description' | 'specifications' | 'reviews';

function Stars({ rating, size = 'h-4 w-4' }: { rating: number; size?: string }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`${size} ${
            i < Math.round(rating)
              ? 'fill-warning-400 text-warning-400'
              : 'text-gray-300 dark:text-neutral-700'
          }`}
        />
      ))}
    </div>
  );
}

function ProductDetailsSkeleton() {
  return (
    <div className="container-page py-10">
      <div className="grid gap-10 lg:grid-cols-2">
        {/* Gallery skeleton */}
        <div className="space-y-4">
          <div className="aspect-square skeleton rounded-2xl" />
          <div className="flex gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-20 w-20 skeleton rounded-lg" />
            ))}
          </div>
        </div>
        {/* Info skeleton */}
        <div className="space-y-4">
          <div className="h-4 w-1/4 skeleton rounded" />
          <div className="h-8 w-3/4 skeleton rounded" />
          <div className="h-4 w-1/2 skeleton rounded" />
          <div className="h-10 w-1/3 skeleton rounded" />
          <div className="h-6 w-1/2 skeleton rounded" />
          <div className="h-10 w-full skeleton rounded" />
          <div className="h-10 w-full skeleton rounded" />
          <div className="h-24 w-full skeleton rounded-xl" />
        </div>
      </div>
    </div>
  );
}

function NotFoundState() {
  return (
    <div className="container-page py-24 text-center">
      <Package className="mx-auto h-16 w-16 text-gray-300 dark:text-neutral-700" />
      <h1 className="mt-4 font-display text-3xl font-bold">Product not found</h1>
      <p className="mt-2 text-gray-500 dark:text-neutral-400">
        The product you’re looking for doesn’t exist or may have been removed.
      </p>
      <Link to="/shop" className="btn-primary mt-6 inline-flex">
        Back to Shop <ChevronRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

function ProductRow({ products }: { products: Product[] }) {
  return (
    <div className="flex snap-x gap-4 overflow-x-auto pb-4 [scrollbar-width:thin]">
      {products.map((p) => (
        <div key={p.id} className="w-[200px] shrink-0 sm:w-[240px] snap-start">
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  );
}

export default function ProductDetails() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const { product, loading } = useProduct(slug ?? '');
  const { user } = useAuth();
  const { addItem } = useCart();
  const { toggle, has } = useWishlist();
  const { toast } = useToast();

  // Related: fetch a batch of products; we filter to the same category client-side
  // (the hook resolves a category slug -> id, but we only have the category id here).
  const { products: related, loading: relatedLoading } = useProducts({
    limit: 5,
  });
  // Recommended: best sellers, limit 4
  const { products: recommended, loading: recommendedLoading } = useProducts({
    flags: ['is_best_seller'],
    sort: 'popularity',
    limit: 4,
  });

  const { reviews, loading: reviewsLoading } = useReviews(product?.id ?? '');

  // Local UI state
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<Tab>('description');
  const [zoom, setZoom] = useState(false);
  const [reviewNonce, setReviewNonce] = useState(0);

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Reset selections when product changes
  useEffect(() => {
    if (product) {
      setActiveImage(0);
      setSelectedSize(product.sizes[0] ?? null);
      setSelectedColor(product.colors[0] ?? null);
      setQuantity(1);
      setActiveTab('description');
    }
  }, [product]);

  // Save to recently_viewed (only when logged in)
  useEffect(() => {
    if (!user || !product) return;
    (async () => {
      await supabase
        .from('recently_viewed')
        .upsert(
          { user_id: user.id, product_id: product.id },
          { onConflict: 'user_id,product_id' }
        );
    })();
  }, [user, product]);

  // Scroll to top on slug change
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slug]);

  if (loading) return <ProductDetailsSkeleton />;
  if (!product) return <NotFoundState />;

  const inWishlist = has(product.id);
  const discountedPrice =
    product.discount > 0
      ? product.price - (product.price * product.discount) / 100
      : product.price;
  const outOfStock = product.stock === 0;

  const images = product.images?.length
    ? product.images
    : [
        'https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg?auto=compress&cs=tinysrgb&w=1200',
      ];

  // Filter related: same category, exclude current product, limit 4
  const relatedProducts = related
    .filter(
      (p) =>
        p.id !== product.id &&
        p.category_id === product.category_id &&
        product.category_id !== null
    )
    .slice(0, 4);

  const handleAddToCart = async () => {
    if (outOfStock) return;
    await addItem(product, quantity, selectedSize ?? undefined, selectedColor ?? undefined);
    toast('Added to cart', 'success');
  };

  const handleBuyNow = async () => {
    if (outOfStock) return;
    await addItem(product, quantity, selectedSize ?? undefined, selectedColor ?? undefined);
    navigate('/checkout');
  };

  const handleWishlist = async () => {
    await toggle(product);
    toast(inWishlist ? 'Removed from wishlist' : 'Added to wishlist', inWishlist ? 'info' : 'success');
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast('Please log in to leave a review', 'warning');
      return;
    }
    if (!reviewComment.trim()) {
      toast('Please write a comment', 'warning');
      return;
    }
    setSubmittingReview(true);
    const { error } = await supabase.from('reviews').insert({
      product_id: product.id,
      user_id: user.id,
      rating: reviewRating,
      title: reviewTitle.trim() || null,
      comment: reviewComment.trim(),
    });
    setSubmittingReview(false);
    if (error) {
      toast(error.message || 'Could not submit review', 'error');
      return;
    }
    toast('Review submitted — thank you!', 'success');
    setReviewTitle('');
    setReviewComment('');
    setReviewRating(5);
    // Force a remount of the reviews section so the new review appears.
    setReviewNonce((n) => n + 1);
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: 'description', label: 'Description' },
    { id: 'specifications', label: 'Specifications' },
    { id: 'reviews', label: `Reviews (${product.reviews_count})` },
  ];

  const specs: { label: string; value: string }[] = [
    { label: 'Brand', value: product.brand ?? '—' },
    {
      label: 'Category',
      value: product.category_id ? 'Available' : 'Uncategorized',
    },
    {
      label: 'Availability',
      value: outOfStock ? 'Out of stock' : `${product.stock} in stock`,
    },
    { label: 'Sizes', value: product.sizes.length ? product.sizes.join(', ') : '—' },
    { label: 'Colors', value: product.colors.length ? product.colors.join(', ') : '—' },
    { label: 'SKU', value: product.id.slice(0, 8).toUpperCase() },
  ];

  return (
    <div className="container-page py-6 md:py-10">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-gray-500 dark:text-neutral-400">
        <Link to="/" className="hover:text-primary-600 dark:hover:text-primary-400">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/shop" className="hover:text-primary-600 dark:hover:text-primary-400">Shop</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate text-neutral-700 dark:text-neutral-300">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:gap-12 lg:grid-cols-2">
        {/* Gallery */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="lg:sticky lg:top-24 lg:self-start"
        >
          <div
            className="group relative aspect-square overflow-hidden rounded-2xl border border-gray-200 dark:border-neutral-800 bg-gray-100 dark:bg-neutral-800"
            onMouseEnter={() => setZoom(true)}
            onMouseLeave={() => setZoom(false)}
          >
            <img
              src={images[activeImage]}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-500 ease-out"
              style={{ transform: zoom ? 'scale(1.6)' : 'scale(1)' }}
            />
            <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-xs text-white backdrop-blur">
              <ZoomIn className="h-3.5 w-3.5" /> Hover to zoom
            </div>
            {product.discount > 0 && (
              <span className="absolute left-3 top-3 badge bg-error-500 text-white">
                -{product.discount}%
              </span>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2 [scrollbar-width:thin]">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                    activeImage === i
                      ? 'border-primary-500 ring-2 ring-primary-500/30'
                      : 'border-gray-200 dark:border-neutral-800 hover:border-gray-300 dark:hover:border-neutral-700'
                  }`}
                  aria-label={`View image ${i + 1}`}
                >
                  <img src={img} alt={`${product.name} ${i + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          {product.brand && (
            <span className="text-sm font-medium uppercase tracking-wide text-primary-600 dark:text-primary-400">
              {product.brand}
            </span>
          )}
          <h1 className="mt-1 font-display text-3xl font-bold leading-tight text-neutral-900 dark:text-white md:text-4xl">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="mt-3 flex items-center gap-3">
            <Stars rating={product.rating} />
            <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
              {product.rating || 'N/A'}
            </span>
            <button
              onClick={() => setActiveTab('reviews')}
              className="text-sm text-gray-500 dark:text-neutral-400 hover:underline"
            >
              ({product.reviews_count} reviews)
            </button>
          </div>

          {/* Price */}
          <div className="mt-5 flex flex-wrap items-end gap-3">
            <span className="font-display text-3xl font-bold text-neutral-900 dark:text-white">
              {formatPrice(discountedPrice)}
            </span>
            {product.discount > 0 && (
              <>
                <span className="text-lg text-gray-400 line-through">
                  {formatPrice(product.price)}
                </span>
                <span className="badge bg-success-500 text-white">
                  Save {formatPrice(product.price - discountedPrice)}
                </span>
              </>
            )}
          </div>

          {/* Stock */}
          <p className="mt-3 text-sm font-medium">
            {outOfStock ? (
              <span className="text-error-500">Out of stock</span>
            ) : product.stock <= 5 ? (
              <span className="text-warning-500">Only {product.stock} left in stock</span>
            ) : (
              <span className="text-success-600 dark:text-success-400">In stock</span>
            )}
          </p>

          {/* Sizes */}
          {product.sizes.length > 0 && (
            <div className="mt-6">
              <p className="label mb-2">Size</p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[3rem] rounded-lg border px-4 py-2 text-sm font-medium transition ${
                      selectedSize === size
                        ? 'border-primary-500 bg-primary-500 text-white'
                        : 'border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:border-primary-400'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Colors */}
          {product.colors.length > 0 && (
            <div className="mt-5">
              <p className="label mb-2">Color</p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                      selectedColor === color
                        ? 'border-primary-500 bg-primary-500 text-white'
                        : 'border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 hover:border-primary-400'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="mt-5">
            <p className="label mb-2">Quantity</p>
            <div className="inline-flex items-center rounded-lg border border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                className="flex h-10 w-10 items-center justify-center text-neutral-600 dark:text-neutral-300 disabled:opacity-40 hover:text-primary-600 dark:hover:text-primary-400"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-12 text-center text-sm font-semibold tabular-nums">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                disabled={outOfStock || quantity >= product.stock}
                className="flex h-10 w-10 items-center justify-center text-neutral-600 dark:text-neutral-300 disabled:opacity-40 hover:text-primary-600 dark:hover:text-primary-400"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={handleAddToCart}
              disabled={outOfStock}
              className="btn-primary flex-1 py-3 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingBag className="h-5 w-5" /> Add to Cart
            </button>
            <button
              onClick={handleBuyNow}
              disabled={outOfStock}
              className="btn-accent flex-1 py-3 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Buy Now
            </button>
            <button
              onClick={handleWishlist}
              className="btn-outline px-4 py-3"
              aria-label="Toggle wishlist"
            >
              <Heart
                className={`h-5 w-5 ${inWishlist ? 'fill-error-500 text-error-500' : ''}`}
              />
            </button>
          </div>

          {/* Shipping info */}
          <div className="mt-8 grid gap-3 rounded-2xl border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <Truck className="h-5 w-5 text-primary-600 dark:text-primary-400" />
              <div>
                <p className="text-sm font-semibold">Free Shipping</p>
                <p className="text-xs text-gray-500 dark:text-neutral-400">On orders over $100</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-success-600 dark:text-success-400" />
              <div>
                <p className="text-sm font-semibold">2-Year Warranty</p>
                <p className="text-xs text-gray-500 dark:text-neutral-400">Full manufacturer cover</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <RefreshCw className="h-5 w-5 text-accent-500" />
              <div>
                <p className="text-sm font-semibold">30-Day Returns</p>
                <p className="text-xs text-gray-500 dark:text-neutral-400">Hassle-free returns</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Tabs */}
      <div className="mt-12">
        <div className="flex gap-1 border-b border-gray-200 dark:border-neutral-800">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`relative px-5 py-3 text-sm font-medium transition ${
                activeTab === t.id
                  ? 'text-primary-600 dark:text-primary-400'
                  : 'text-gray-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
              }`}
            >
              {t.label}
              {activeTab === t.id && (
                <motion.span
                  layoutId="tab-underline"
                  className="absolute inset-x-0 -bottom-px h-0.5 bg-primary-500"
                />
              )}
            </button>
          ))}
        </div>

        <div className="py-6">
          {activeTab === 'description' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="prose prose-sm dark:prose-invert max-w-none"
            >
              <p className="whitespace-pre-line text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {product.description || 'No description available for this product.'}
              </p>
            </motion.div>
          )}

          {activeTab === 'specifications' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden rounded-xl border border-gray-200 dark:border-neutral-800"
            >
              <table className="w-full text-sm">
                <tbody>
                  {specs.map((s, i) => (
                    <tr
                      key={s.label}
                      className={i % 2 === 0 ? 'bg-gray-50 dark:bg-neutral-900/50' : ''}
                    >
                      <th className="w-1/3 px-4 py-3 text-left font-medium text-gray-500 dark:text-neutral-400 align-top">
                        {s.label}
                      </th>
                      <td className="px-4 py-3 text-neutral-800 dark:text-neutral-200">{s.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          )}

          {activeTab === 'reviews' && (
            <motion.div
              key={reviewNonce}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="grid gap-8 lg:grid-cols-2"
            >
              {/* Reviews list */}
              <div>
                <h3 className="font-display text-lg font-semibold">Customer Reviews</h3>
                {reviewsLoading ? (
                  <div className="mt-4 space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="h-24 skeleton rounded-xl" />
                    ))}
                  </div>
                ) : reviews.length === 0 ? (
                  <p className="mt-4 text-sm text-gray-500 dark:text-neutral-400">
                    No reviews yet. Be the first to share your thoughts!
                  </p>
                ) : (
                  <ul className="mt-4 space-y-4">
                    {reviews.map((r) => (
                      <li
                        key={r.id}
                        className="rounded-xl border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4"
                      >
                        <div className="flex items-center justify-between">
                          <Stars rating={r.rating} size="h-3.5 w-3.5" />
                          <span className="text-xs text-gray-400">
                            {formatDate(r.created_at)}
                          </span>
                        </div>
                        {r.title && (
                          <p className="mt-2 text-sm font-semibold text-neutral-900 dark:text-white">
                            {r.title}
                          </p>
                        )}
                        {r.comment && (
                          <p className="mt-1 text-sm text-neutral-700 dark:text-neutral-300">
                            {r.comment}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Review form */}
              <div className="rounded-xl border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5">
                <h3 className="font-display text-lg font-semibold">Write a Review</h3>
                {user ? (
                  <form onSubmit={submitReview} className="mt-4 space-y-4">
                    <div>
                      <p className="label mb-2">Your Rating</p>
                      <div className="flex gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setReviewRating(i + 1)}
                            aria-label={`Rate ${i + 1} star${i ? 's' : ''}`}
                          >
                            <Star
                              className={`h-6 w-6 transition ${
                                i < reviewRating
                                  ? 'fill-warning-400 text-warning-400'
                                  : 'text-gray-300 dark:text-neutral-700'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label htmlFor="review-title" className="label">
                        Title (optional)
                      </label>
                      <input
                        id="review-title"
                        type="text"
                        value={reviewTitle}
                        onChange={(e) => setReviewTitle(e.target.value)}
                        className="input mt-1"
                        placeholder="Summarize your experience"
                      />
                    </div>
                    <div>
                      <label htmlFor="review-comment" className="label">
                        Comment
                      </label>
                      <textarea
                        id="review-comment"
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        rows={4}
                        className="input mt-1 resize-none"
                        placeholder="What did you like or dislike?"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="btn-primary w-full py-2.5 disabled:opacity-50"
                    >
                      {submittingReview ? 'Submitting…' : 'Submit Review'}
                    </button>
                  </form>
                ) : (
                  <div className="mt-4 rounded-lg bg-gray-50 dark:bg-neutral-800/50 p-4 text-center">
                    <p className="text-sm text-gray-500 dark:text-neutral-400">
                      You need to be logged in to leave a review.
                    </p>
                    <Link to="/login" className="btn-outline mt-3 inline-flex py-2 text-sm">
                      Log In
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-14">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">Related Products</h2>
            <Link
              to="/shop"
              className="hidden items-center gap-1 text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline sm:flex"
            >
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          {relatedLoading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <ProductRow products={relatedProducts} />
          )}
        </section>
      )}

      {/* Recommended Products */}
      <section className="mt-14">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold">You May Also Like</h2>
          <Link
            to="/shop"
            className="hidden items-center gap-1 text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline sm:flex"
          >
            View All <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        {recommendedLoading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {recommended
              .filter((p) => p.id !== product.id)
              .slice(0, 4)
              .map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
          </div>
        )}
      </section>
    </div>
  );
}
