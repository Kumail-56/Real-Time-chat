import { Link } from 'react-router-dom';
import { Star, ShoppingBag, Heart, X } from 'lucide-react';
import type { Product } from '../types';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../lib/utils';
import { useEffect } from 'react';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export default function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { toggle, has } = useWishlist();
  const { addItem } = useCart();
  const { toast } = useToast();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!product) return null;

  const discountedPrice = product.discount > 0
    ? product.price - (product.price * product.discount) / 100
    : product.price;

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative z-10 w-full max-w-3xl rounded-2xl bg-white dark:bg-neutral-900 shadow-2xl animate-scale-in max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full bg-white/90 dark:bg-neutral-800/90 p-2 shadow hover:scale-110 transition"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid md:grid-cols-2 gap-6 p-6">
          {/* Image */}
          <div className="aspect-square rounded-xl overflow-hidden bg-gray-100 dark:bg-neutral-800">
            <img
              src={product.images[0] ?? ''}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>

          {/* Info */}
          <div className="flex flex-col">
            {product.brand && (
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{product.brand}</span>
            )}
            <h2 className="mt-1 font-display text-xl font-bold">{product.name}</h2>

            <div className="mt-2 flex items-center gap-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${s <= Math.round(product.rating) ? 'fill-warning-400 text-warning-400' : 'text-gray-300 dark:text-neutral-700'}`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-500">({product.reviews_count} reviews)</span>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <span className="text-2xl font-bold">{formatPrice(discountedPrice)}</span>
              {product.discount > 0 && (
                <>
                  <span className="text-lg text-gray-400 line-through">{formatPrice(product.price)}</span>
                  <span className="badge bg-error-500 text-white">-{product.discount}%</span>
                </>
              )}
            </div>

            <p className="mt-3 text-sm text-gray-600 dark:text-neutral-400 line-clamp-4">{product.description}</p>

            {product.colors.length > 0 && (
              <div className="mt-4">
                <p className="label">Colors</p>
                <div className="flex gap-2">
                  {product.colors.map((c) => (
                    <span key={c} className="badge bg-gray-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">{c}</span>
                  ))}
                </div>
              </div>
            )}

            {product.sizes.length > 0 && (
              <div className="mt-3">
                <p className="label">Sizes</p>
                <div className="flex gap-2 flex-wrap">
                  {product.sizes.map((s) => (
                    <span key={s} className="badge bg-gray-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">{s}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 flex gap-2">
              <button
                onClick={() => {
                  addItem(product);
                  toast('Added to cart', 'success');
                }}
                disabled={product.stock === 0}
                className="btn-primary flex-1"
              >
                <ShoppingBag className="h-4 w-4" /> Add to Cart
              </button>
              <button
                onClick={() => {
                  toggle(product);
                  toast(has(product.id) ? 'Removed from wishlist' : 'Added to wishlist', has(product.id) ? 'info' : 'success');
                }}
                className="btn-outline"
              >
                <Heart className={`h-4 w-4 ${has(product.id) ? 'fill-error-500 text-error-500' : ''}`} />
              </button>
            </div>

            <Link to={`/product/${product.slug}`} className="btn-ghost mt-3 justify-center">
              View Full Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
