import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import type { Product } from '../types';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../lib/utils';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export default function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { toggle, has } = useWishlist();
  const { addItem } = useCart();
  const { toast } = useToast();

  const discountedPrice = product.discount > 0
    ? product.price - (product.price * product.discount) / 100
    : product.price;

  const inWishlist = has(product.id);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 transition-all duration-300 hover:shadow-lg hover:border-gray-300 dark:hover:border-neutral-700">
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-neutral-800">
        <Link to={`/product/${product.slug}`}>
          <img
            src={product.images[0] ?? 'https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg'}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {product.discount > 0 && (
            <span className="badge bg-error-500 text-white">-{product.discount}%</span>
          )}
          {product.is_new && (
            <span className="badge bg-primary-600 text-white">NEW</span>
          )}
          {product.is_flash_sale && (
            <span className="badge bg-accent-500 text-white">FLASH</span>
          )}
        </div>

        {/* Wishlist */}
        <button
          onClick={() => {
            toggle(product);
            toast(inWishlist ? 'Removed from wishlist' : 'Added to wishlist', inWishlist ? 'info' : 'success');
          }}
          className="absolute right-2 top-2 rounded-full bg-white/90 dark:bg-neutral-900/90 p-2 shadow-sm transition hover:scale-110"
          aria-label="Toggle wishlist"
        >
          <Heart className={`h-4 w-4 ${inWishlist ? 'fill-error-500 text-error-500' : 'text-neutral-600 dark:text-neutral-300'}`} />
        </button>

        {/* Quick view */}
        {onQuickView && (
          <button
            onClick={() => onQuickView(product)}
            className="absolute inset-x-2 bottom-2 translate-y-full opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 btn-outline py-2 text-xs backdrop-blur"
          >
            Quick View
          </button>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col p-3">
        {product.brand && (
          <span className="text-xs font-medium text-gray-500 dark:text-neutral-500 uppercase tracking-wide">{product.brand}</span>
        )}
        <Link to={`/product/${product.slug}`} className="mt-1">
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 line-clamp-2 hover:text-primary-600 dark:hover:text-primary-400 transition">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        <div className="mt-1.5 flex items-center gap-1">
          <Star className="h-3.5 w-3.5 fill-warning-400 text-warning-400" />
          <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">{product.rating || 'N/A'}</span>
          <span className="text-xs text-gray-400">({product.reviews_count})</span>
        </div>

        {/* Price */}
        <div className="mt-2 flex items-center gap-2">
          <span className="text-base font-bold text-neutral-900 dark:text-white">{formatPrice(discountedPrice)}</span>
          {product.discount > 0 && (
            <span className="text-sm text-gray-400 line-through">{formatPrice(product.price)}</span>
          )}
        </div>

        {/* Stock */}
        <div className="mt-1">
          {product.stock > 0 ? (
            <span className="text-xs text-success-600 dark:text-success-400 font-medium">In Stock</span>
          ) : (
            <span className="text-xs text-error-500 font-medium">Out of Stock</span>
          )}
        </div>

        {/* Actions */}
        <div className="mt-3 flex gap-2">
          <button
            onClick={() => {
              addItem(product);
              toast('Added to cart', 'success');
            }}
            disabled={product.stock === 0}
            className="btn-primary flex-1 py-2 text-xs"
          >
            <ShoppingBag className="h-3.5 w-3.5" /> Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
