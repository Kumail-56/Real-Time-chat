import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';
import ProductCardSkeleton from '../components/ProductCardSkeleton';
import type { Product } from '../types';

interface WishlistProps {
  onQuickView: (product: Product) => void;
}

export default function Wishlist({ onQuickView }: WishlistProps) {
  const { items, loading, toggle, count } = useWishlist();
  const { addItem } = useCart();
  const { toast } = useToast();

  const handleRemove = async (product: Product) => {
    await toggle(product);
    toast('Removed from wishlist', 'info');
  };

  // Loading state
  if (loading) {
    return (
      <div className="container-page py-8 md:py-12">
        <div className="mb-6 md:mb-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-neutral-900 dark:text-white">
            Wishlist
          </h1>
          <p className="mt-1 text-gray-500 dark:text-neutral-400">Loading your saved items…</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  // Empty state
  if (items.length === 0) {
    return (
      <div className="container-page py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto flex max-w-md flex-col items-center justify-center py-16 text-center"
        >
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gray-100 dark:bg-neutral-800">
            <Heart className="h-12 w-12 text-gray-400 dark:text-neutral-500" />
          </div>
          <h1 className="mt-6 font-display text-2xl font-bold text-neutral-900 dark:text-white">
            Your wishlist is empty
          </h1>
          <p className="mt-2 text-gray-500 dark:text-neutral-400">
            Save items you love by tapping the heart icon. They'll show up here so you can easily find them later.
          </p>
          <Link to="/shop" className="btn-primary mt-8">
            <ShoppingBag className="h-4 w-4" /> Browse Products
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container-page py-8 md:py-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-6 md:mb-8 flex items-end justify-between gap-4"
      >
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-neutral-900 dark:text-white">
            Wishlist
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-neutral-400">
            {count} {count === 1 ? 'item' : 'items'} saved
          </p>
        </div>
        <Link
          to="/shop"
          className="btn-outline hidden sm:inline-flex"
        >
          <ShoppingBag className="h-4 w-4" /> Browse Products
        </Link>
      </motion.div>

      {/* Quick actions bar */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <button
          onClick={async () => {
            await Promise.all(items.map((p) => addItem(p)));
            toast('All items added to cart', 'success');
          }}
          className="btn-outline text-sm"
        >
          <ShoppingBag className="h-4 w-4" /> Add All to Cart
        </button>
      </div>

      {/* Grid */}
      <motion.div layout className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        <AnimatePresence mode="popLayout">
          {items.map((product) => (
            <motion.div
              key={product.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              className="relative group"
            >
              <ProductCard product={product} onQuickView={onQuickView} />
              {/* Quick remove overlay button */}
              <button
                onClick={() => handleRemove(product)}
                className="absolute -top-2 -right-2 z-10 rounded-full bg-error-500 p-1.5 text-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-error-600"
                aria-label="Remove from wishlist"
                title="Remove from wishlist"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Move all to cart CTA (mobile) */}
      <div className="mt-8 flex justify-center sm:hidden">
        <button
          onClick={async () => {
            await Promise.all(items.map((p) => addItem(p)));
            toast('All items added to cart', 'success');
          }}
          className="btn-primary w-full"
        >
          <ShoppingBag className="h-4 w-4" /> Add All to Cart
        </button>
      </div>
    </div>
  );
}
