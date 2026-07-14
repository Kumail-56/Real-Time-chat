import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Trash2,
  Minus,
  Plus,
  Tag,
  X,
  ArrowRight,
  Heart,
  ShoppingBag as ShoppingBagIcon,
  Loader2,
  ShoppingCart,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../lib/utils';

export default function Cart() {
  const {
    items,
    loading,
    coupon,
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
  } = useCart();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [couponCode, setCouponCode] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      toast('Please enter a coupon code', 'warning');
      return;
    }
    setApplyingCoupon(true);
    const { error } = await applyCoupon(couponCode.trim());
    setApplyingCoupon(false);
    if (error) {
      toast(error, 'error');
    } else {
      toast('Coupon applied successfully', 'success');
      setCouponCode('');
    }
  };

  const handleCheckout = () => {
    if (items.length === 0) {
      toast('Your cart is empty', 'warning');
      return;
    }
    navigate('/checkout');
  };

  const handleClearCart = async () => {
    await clearCart();
    toast('Cart cleared', 'info');
  };

  if (loading) {
    return (
      <div className="container-page py-20">
        <div className="flex h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
        </div>
      </div>
    );
  }

  // Empty cart state
  if (items.length === 0 && savedItems.length === 0) {
    return (
      <div className="container-page py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto flex max-w-md flex-col items-center justify-center py-16 text-center"
        >
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gray-100 dark:bg-neutral-800">
            <ShoppingBag className="h-12 w-12 text-gray-400 dark:text-neutral-500" />
          </div>
          <h1 className="mt-6 font-display text-2xl font-bold text-neutral-900 dark:text-white">
            Your cart is empty
          </h1>
          <p className="mt-2 text-gray-500 dark:text-neutral-400">
            Looks like you haven't added anything yet. Let's find something you'll love.
          </p>
          <Link to="/shop" className="btn-primary mt-8">
            <ShoppingCart className="h-4 w-4" /> Continue Shopping
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8 flex items-center justify-between"
      >
        <div>
          <h1 className="font-display text-3xl font-bold text-neutral-900 dark:text-white">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-neutral-400">
            {itemCount} {itemCount === 1 ? 'item' : 'items'} in your cart
          </p>
        </div>
        {items.length > 0 && (
          <button
            onClick={handleClearCart}
            className="btn-outline text-sm text-error-600 dark:text-error-400 border-error-200 dark:border-error-900/50 hover:bg-error-50 dark:hover:bg-error-950/30"
          >
            <Trash2 className="h-4 w-4" /> Clear Cart
          </button>
        )}
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Items */}
          {items.length > 0 && (
            <div className="card overflow-hidden">
              <div className="border-b border-gray-100 dark:border-neutral-800 px-5 py-4">
                <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
                  Cart Items
                </h2>
              </div>
              <ul className="divide-y divide-gray-100 dark:divide-neutral-800">
                <AnimatePresence initial={false}>
                  {items.map((item) => {
                    const discountedPrice =
                      item.product.discount > 0
                        ? item.product.price - (item.product.price * item.product.discount) / 100
                        : item.product.price;
                    return (
                      <motion.li
                        key={`${item.product.id}-${item.size}-${item.color}`}
                        layout
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                        className="flex gap-4 p-5"
                      >
                        {/* Image */}
                        <Link
                          to={`/product/${item.product.slug}`}
                          className="shrink-0"
                        >
                          <div className="h-24 w-24 overflow-hidden rounded-lg bg-gray-100 dark:bg-neutral-800">
                            <img
                              src={item.product.images[0] ?? ''}
                              alt={item.product.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        </Link>

                        {/* Details */}
                        <div className="flex flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              {item.product.brand && (
                                <span className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-neutral-500">
                                  {item.product.brand}
                                </span>
                              )}
                              <Link to={`/product/${item.product.slug}`}>
                                <h3 className="font-medium text-neutral-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition line-clamp-1">
                                  {item.product.name}
                                </h3>
                              </Link>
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
                                {item.product.discount > 0 && (
                                  <span className="badge bg-error-500 text-white">
                                    -{item.product.discount}%
                                  </span>
                                )}
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                removeItem(item.product.id, item.size, item.color);
                                toast('Item removed from cart', 'info');
                              }}
                              className="rounded-lg p-1.5 text-gray-400 hover:bg-error-50 hover:text-error-500 dark:hover:bg-error-950/30 transition"
                              aria-label="Remove item"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>

                          {/* Bottom row: price + qty + actions */}
                          <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                            <div className="flex items-center gap-3">
                              <span className="font-bold text-neutral-900 dark:text-white">
                                {formatPrice(discountedPrice)}
                              </span>
                              {item.product.discount > 0 && (
                                <span className="text-sm text-gray-400 line-through">
                                  {formatPrice(item.product.price)}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              {/* Quantity selector */}
                              <div className="flex items-center rounded-lg border border-gray-200 dark:border-neutral-700">
                                <button
                                  onClick={() =>
                                    updateQuantity(
                                      item.product.id,
                                      item.quantity - 1,
                                      item.size,
                                      item.color
                                    )
                                  }
                                  disabled={item.quantity <= 1}
                                  className="flex h-8 w-8 items-center justify-center rounded-l-lg text-neutral-600 dark:text-neutral-300 hover:bg-gray-100 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span className="flex h-8 w-10 items-center justify-center text-sm font-medium text-neutral-900 dark:text-white">
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() =>
                                    updateQuantity(
                                      item.product.id,
                                      item.quantity + 1,
                                      item.size,
                                      item.color
                                    )
                                  }
                                  disabled={item.quantity >= item.product.stock}
                                  className="flex h-8 w-8 items-center justify-center rounded-r-lg text-neutral-600 dark:text-neutral-300 hover:bg-gray-100 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition"
                                  aria-label="Increase quantity"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              {/* Save for later */}
                              <button
                                onClick={() => {
                                  saveForLater(item.product.id, item.size, item.color);
                                  toast('Saved for later', 'info');
                                }}
                                className="btn-outline text-xs py-1.5 px-3"
                              >
                                <Heart className="h-3.5 w-3.5" /> Save for Later
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            </div>
          )}

          {/* Saved for Later */}
          {savedItems.length > 0 && (
            <div className="card overflow-hidden">
              <div className="border-b border-gray-100 dark:border-neutral-800 px-5 py-4">
                <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
                  Saved for Later
                  <span className="ml-2 text-sm font-normal text-gray-500 dark:text-neutral-400">
                    ({savedItems.length})
                  </span>
                </h2>
              </div>
              <ul className="divide-y divide-gray-100 dark:divide-neutral-800">
                {savedItems.map((item) => {
                  const discountedPrice =
                    item.product.discount > 0
                      ? item.product.price - (item.product.price * item.product.discount) / 100
                      : item.product.price;
                  return (
                    <motion.li
                      key={`${item.product.id}-${item.size}-${item.color}`}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3 }}
                      className="flex gap-4 p-5"
                    >
                      <Link to={`/product/${item.product.slug}`} className="shrink-0">
                        <div className="h-20 w-20 overflow-hidden rounded-lg bg-gray-100 dark:bg-neutral-800">
                          <img
                            src={item.product.images[0] ?? ''}
                            alt={item.product.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </Link>
                      <div className="flex flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            {item.product.brand && (
                              <span className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-neutral-500">
                                {item.product.brand}
                              </span>
                            )}
                            <Link to={`/product/${item.product.slug}`}>
                              <h3 className="font-medium text-neutral-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition line-clamp-1">
                                {item.product.name}
                              </h3>
                            </Link>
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
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              removeItem(item.product.id, item.size, item.color);
                              toast('Item removed', 'info');
                            }}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-error-50 hover:text-error-500 dark:hover:bg-error-950/30 transition"
                            aria-label="Remove item"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                          <span className="font-bold text-neutral-900 dark:text-white">
                            {formatPrice(discountedPrice)}
                          </span>
                          <button
                            onClick={() => {
                              moveToCart(item.product.id, item.size, item.color);
                              toast('Moved to cart', 'success');
                            }}
                            className="btn-primary text-xs py-1.5 px-3"
                          >
                            <ShoppingBagIcon className="h-3.5 w-3.5" /> Move to Cart
                          </button>
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Continue shopping link */}
          <Link
            to="/shop"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline"
          >
            <ArrowRight className="h-4 w-4 rotate-180" /> Continue Shopping
          </Link>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="card sticky top-24 p-6"
          >
            <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
              Order Summary
            </h2>

            {/* Coupon */}
            <div className="mt-5">
              {coupon ? (
                <div className="flex items-center justify-between rounded-lg border border-success-200 dark:border-success-900/50 bg-success-50 dark:bg-success-950/30 px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-success-600 dark:text-success-400" />
                    <span className="text-sm font-medium text-success-700 dark:text-success-300">
                      {coupon.code}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      removeCoupon();
                      toast('Coupon removed', 'info');
                    }}
                    className="text-gray-400 hover:text-error-500 transition"
                    aria-label="Remove coupon"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
                    placeholder="Coupon code"
                    className="input flex-1"
                    aria-label="Coupon code"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    disabled={applyingCoupon}
                    className="btn-outline shrink-0"
                  >
                    {applyingCoupon ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      'Apply'
                    )}
                  </button>
                </div>
              )}
              {coupon?.description && (
                <p className="mt-1.5 text-xs text-success-600 dark:text-success-400">
                  {coupon.description}
                </p>
              )}
            </div>

            {/* Summary lines */}
            <dl className="mt-5 space-y-3 border-t border-gray-100 dark:border-neutral-800 pt-5">
              <div className="flex items-center justify-between text-sm">
                <dt className="text-gray-500 dark:text-neutral-400">Subtotal</dt>
                <dd className="font-medium text-neutral-900 dark:text-white">
                  {formatPrice(subtotal)}
                </dd>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <dt className="text-success-600 dark:text-success-400">Discount</dt>
                  <dd className="font-medium text-success-600 dark:text-success-400">
                    -{formatPrice(discount)}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <dt className="text-gray-500 dark:text-neutral-400">Tax (8%)</dt>
                <dd className="font-medium text-neutral-900 dark:text-white">
                  {formatPrice(tax)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-sm">
                <dt className="text-gray-500 dark:text-neutral-400">Shipping</dt>
                <dd className="font-medium text-neutral-900 dark:text-white">
                  {shipping === 0 ? (
                    <span className="text-success-600 dark:text-success-400">Free</span>
                  ) : (
                    formatPrice(shipping)
                  )}
                </dd>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-gray-400 dark:text-neutral-500">
                  Add {formatPrice(100 - (subtotal - discount))} more for free shipping.
                </p>
              )}
            </dl>

            {/* Total */}
            <div className="mt-5 flex items-center justify-between border-t border-gray-100 dark:border-neutral-800 pt-5">
              <span className="font-display text-base font-semibold text-neutral-900 dark:text-white">
                Total
              </span>
              <span className="font-display text-2xl font-bold text-neutral-900 dark:text-white">
                {formatPrice(total)}
              </span>
            </div>

            {/* Checkout */}
            <button
              onClick={handleCheckout}
              disabled={items.length === 0}
              className="btn-primary w-full mt-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </button>

            {/* Trust badges */}
            <div className="mt-5 flex items-center justify-center gap-4 text-xs text-gray-400 dark:text-neutral-500">
              <span className="flex items-center gap-1">
                <ShoppingBag className="h-3.5 w-3.5" /> Secure Checkout
              </span>
              <span className="flex items-center gap-1">
                <Tag className="h-3.5 w-3.5" /> Free Returns
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
