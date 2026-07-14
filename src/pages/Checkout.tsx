import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CreditCard,
  Wallet,
  MapPin,
  Truck,
  ShoppingBag,
  CheckCircle2,
  Loader2,
  Lock,
  ChevronRight,
  User,
  Phone,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabase';
import { generateOrderNumber, formatPrice } from '../lib/utils';
import type { Address } from '../types';

interface AddressForm {
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

const emptyAddress: AddressForm = {
  full_name: '',
  phone: '',
  address_line1: '',
  address_line2: '',
  city: '',
  state: '',
  postal_code: '',
  country: 'United States',
};

type PaymentMethod = 'cod' | 'card';

export default function Checkout() {
  const {
    items,
    subtotal,
    discount,
    tax,
    shipping,
    total,
    coupon,
    clearCart,
  } = useCart();
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);

  const [billing, setBilling] = useState<AddressForm>(emptyAddress);
  const [shippingAddr, setShippingAddr] = useState<AddressForm>(emptyAddress);
  const [sameAsBilling, setSameAsBilling] = useState(true);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load saved addresses
  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      setLoadingAddresses(true);
      const { data, error } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', user.id)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false });
      if (!active) return;
      if (error) {
        toast('Could not load saved addresses', 'error');
      } else if (data && data.length > 0) {
        const list = data as Address[];
        setAddresses(list);
        const defaultAddr = list.find((a) => a.is_default) ?? list[0];
        setSelectedAddressId(defaultAddr.id);
        fillFromAddress(defaultAddr);
      }
      setLoadingAddresses(false);
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Prefill name from profile
  useEffect(() => {
    if (profile?.full_name && !billing.full_name) {
      setBilling((b) => ({ ...b, full_name: profile.full_name ?? '' }));
    }
    if (profile?.phone && !billing.phone) {
      setBilling((b) => ({ ...b, phone: profile.phone ?? '' }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  const fillFromAddress = (addr: Address) => {
    const form: AddressForm = {
      full_name: addr.full_name,
      phone: addr.phone ?? '',
      address_line1: addr.address_line1,
      address_line2: addr.address_line2 ?? '',
      city: addr.city,
      state: addr.state,
      postal_code: addr.postal_code ?? '',
      country: addr.country,
    };
    setBilling(form);
    setShippingAddr(form);
  };

  const handleSelectAddress = (addr: Address) => {
    setSelectedAddressId(addr.id);
    fillFromAddress(addr);
  };

  const validate = (): boolean => {
    const e: Record<string, string> = {};
    const b = billing;
    if (!b.full_name.trim()) e.billing_full_name = 'Full name is required';
    if (!b.phone.trim()) e.billing_phone = 'Phone is required';
    if (!b.address_line1.trim()) e.billing_address_line1 = 'Address is required';
    if (!b.city.trim()) e.billing_city = 'City is required';
    if (!b.state.trim()) e.billing_state = 'State is required';
    if (!b.postal_code.trim()) e.billing_postal_code = 'Postal code is required';
    if (!b.country.trim()) e.billing_country = 'Country is required';

    if (!sameAsBilling) {
      const s = shippingAddr;
      if (!s.full_name.trim()) e.shipping_full_name = 'Full name is required';
      if (!s.phone.trim()) e.shipping_phone = 'Phone is required';
      if (!s.address_line1.trim()) e.shipping_address_line1 = 'Address is required';
      if (!s.city.trim()) e.shipping_city = 'City is required';
      if (!s.state.trim()) e.shipping_state = 'State is required';
      if (!s.postal_code.trim()) e.shipping_postal_code = 'Postal code is required';
      if (!s.country.trim()) e.shipping_country = 'Country is required';
    }

    if (paymentMethod === 'card') {
      if (!cardName.trim()) e.card_name = 'Name on card is required';
      if (cardNumber.replace(/\s/g, '').length < 15) e.card_number = 'Valid card number is required';
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) e.card_expiry = 'Use MM/YY format';
      if (cardCvv.length < 3) e.card_cvv = 'Valid CVV is required';
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const formatCardNumber = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast('Please sign in to place your order', 'warning');
      navigate('/login');
      return;
    }
    if (items.length === 0) {
      toast('Your cart is empty', 'warning');
      navigate('/cart');
      return;
    }
    if (!validate()) {
      toast('Please fill in all required fields', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const orderNumber = generateOrderNumber();
      const billingAddress = billing;
      const shippingAddress = sameAsBilling ? billing : shippingAddr;
      const paymentMethodLabel = paymentMethod === 'cod' ? 'Cash on Delivery' : 'Card Payment';

      // 1. Create order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          order_number: orderNumber,
          status: 'pending',
          subtotal,
          discount,
          tax,
          shipping,
          total,
          coupon_code: coupon?.code ?? null,
          payment_method: paymentMethodLabel,
          shipping_address: shippingAddress,
          billing_address: billingAddress,
        })
        .select()
        .single();

      if (orderError || !order) {
        throw new Error(orderError?.message ?? 'Failed to create order');
      }

      // 2. Insert order items
      const orderItems = items.map((item) => {
        const discountedPrice =
          item.product.discount > 0
            ? item.product.price - (item.product.price * item.product.discount) / 100
            : item.product.price;
        return {
          order_id: order.id,
          product_id: item.product.id,
          name: item.product.name,
          image: item.product.images[0] ?? null,
          price: discountedPrice,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        };
      });

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
      if (itemsError) throw new Error(itemsError.message);

      // 3. Clear cart
      await clearCart();

      toast('Order placed successfully!', 'success');

      // 4. Navigate to success page with order details
      navigate('/order-success', {
        state: {
          orderNumber,
          total,
          paymentMethod: paymentMethodLabel,
          email: user.email,
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to place order';
      toast(message, 'error');
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container-page py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto flex max-w-md flex-col items-center justify-center py-16 text-center"
        >
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gray-100 dark:bg-neutral-800">
            <ShoppingBag className="h-12 w-12 text-gray-400 dark:text-neutral-500" />
          </div>
          <h1 className="mt-6 font-display text-2xl font-bold text-neutral-900 dark:text-white">
            Your cart is empty
          </h1>
          <p className="mt-2 text-gray-500 dark:text-neutral-400">
            Add items to your cart before checking out.
          </p>
          <button onClick={() => navigate('/shop')} className="btn-primary mt-8">
            Continue Shopping
          </button>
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
        className="mb-8"
      >
        <nav className="flex items-center gap-1 text-xs text-gray-500 dark:text-neutral-400">
          <span>Cart</span>
          <ChevronRight className="h-3 w-3" />
          <span className="font-medium text-primary-600 dark:text-primary-400">Checkout</span>
        </nav>
        <h1 className="mt-2 font-display text-3xl font-bold text-neutral-900 dark:text-white">
          Checkout
        </h1>
      </motion.div>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
        {/* Left: Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* Saved Addresses */}
          {addresses.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="card p-6"
            >
              <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary-500" /> Saved Addresses
              </h2>
              {loadingAddresses ? (
                <div className="mt-4 flex items-center gap-2 text-sm text-gray-500 dark:text-neutral-400">
                  <Loader2 className="h-4 w-4 animate-spin" /> Loading addresses...
                </div>
              ) : (
                <div className="mt-4 grid sm:grid-cols-2 gap-3">
                  {addresses.map((addr) => (
                    <button
                      type="button"
                      key={addr.id}
                      onClick={() => handleSelectAddress(addr)}
                      className={`text-left rounded-lg border p-4 transition ${
                        selectedAddressId === addr.id
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/30 ring-1 ring-primary-500'
                          : 'border-gray-200 dark:border-neutral-800 hover:border-gray-300 dark:hover:border-neutral-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-neutral-900 dark:text-white">
                          {addr.full_name}
                        </span>
                        {addr.is_default && (
                          <span className="badge bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-gray-500 dark:text-neutral-400">
                        {addr.address_line1}
                        {addr.address_line2 ? `, ${addr.address_line2}` : ''}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-neutral-400">
                        {addr.city}, {addr.state} {addr.postal_code}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-neutral-400">{addr.country}</p>
                    </button>
                  ))}
                </div>
              )}
            </motion.section>
          )}

          {/* Billing Address */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="card p-6"
          >
            <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
              <User className="h-5 w-5 text-primary-500" /> Billing Address
            </h2>
            <div className="mt-4 grid sm:grid-cols-2 gap-4">
              <Field
                label="Full Name"
                icon={<User className="h-4 w-4" />}
                error={errors.billing_full_name}
                required
              >
                <input
                  type="text"
                  value={billing.full_name}
                  onChange={(e) => setBilling({ ...billing, full_name: e.target.value })}
                  className="input"
                  placeholder="John Doe"
                />
              </Field>
              <Field
                label="Phone"
                icon={<Phone className="h-4 w-4" />}
                error={errors.billing_phone}
                required
              >
                <input
                  type="tel"
                  value={billing.phone}
                  onChange={(e) => setBilling({ ...billing, phone: e.target.value })}
                  className="input"
                  placeholder="+1 (555) 000-0000"
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Address Line 1" error={errors.billing_address_line1} required>
                  <input
                    type="text"
                    value={billing.address_line1}
                    onChange={(e) => setBilling({ ...billing, address_line1: e.target.value })}
                    className="input"
                    placeholder="Street address"
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Address Line 2 (optional)">
                  <input
                    type="text"
                    value={billing.address_line2}
                    onChange={(e) => setBilling({ ...billing, address_line2: e.target.value })}
                    className="input"
                    placeholder="Apartment, suite, etc."
                  />
                </Field>
              </div>
              <Field label="City" error={errors.billing_city} required>
                <input
                  type="text"
                  value={billing.city}
                  onChange={(e) => setBilling({ ...billing, city: e.target.value })}
                  className="input"
                  placeholder="New York"
                />
              </Field>
              <Field label="State / Province" error={errors.billing_state} required>
                <input
                  type="text"
                  value={billing.state}
                  onChange={(e) => setBilling({ ...billing, state: e.target.value })}
                  className="input"
                  placeholder="NY"
                />
              </Field>
              <Field label="Postal Code" error={errors.billing_postal_code} required>
                <input
                  type="text"
                  value={billing.postal_code}
                  onChange={(e) => setBilling({ ...billing, postal_code: e.target.value })}
                  className="input"
                  placeholder="10001"
                />
              </Field>
              <Field label="Country" error={errors.billing_country} required>
                <input
                  type="text"
                  value={billing.country}
                  onChange={(e) => setBilling({ ...billing, country: e.target.value })}
                  className="input"
                  placeholder="United States"
                />
              </Field>
            </div>

            {/* Same as billing checkbox */}
            <label className="mt-5 flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={sameAsBilling}
                onChange={(e) => setSameAsBilling(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 dark:border-neutral-700 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-neutral-700 dark:text-neutral-300">
                Shipping address is the same as billing
              </span>
            </label>
          </motion.section>

          {/* Shipping Address (if different) */}
          {!sameAsBilling && (
            <motion.section
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.3 }}
              className="card p-6"
            >
              <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
                <Truck className="h-5 w-5 text-primary-500" /> Shipping Address
              </h2>
              <div className="mt-4 grid sm:grid-cols-2 gap-4">
                <Field label="Full Name" error={errors.shipping_full_name} required>
                  <input
                    type="text"
                    value={shippingAddr.full_name}
                    onChange={(e) => setShippingAddr({ ...shippingAddr, full_name: e.target.value })}
                    className="input"
                    placeholder="John Doe"
                  />
                </Field>
                <Field label="Phone" error={errors.shipping_phone} required>
                  <input
                    type="tel"
                    value={shippingAddr.phone}
                    onChange={(e) => setShippingAddr({ ...shippingAddr, phone: e.target.value })}
                    className="input"
                    placeholder="+1 (555) 000-0000"
                  />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Address Line 1" error={errors.shipping_address_line1} required>
                    <input
                      type="text"
                      value={shippingAddr.address_line1}
                      onChange={(e) => setShippingAddr({ ...shippingAddr, address_line1: e.target.value })}
                      className="input"
                      placeholder="Street address"
                    />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="Address Line 2 (optional)">
                    <input
                      type="text"
                      value={shippingAddr.address_line2}
                      onChange={(e) => setShippingAddr({ ...shippingAddr, address_line2: e.target.value })}
                      className="input"
                      placeholder="Apartment, suite, etc."
                    />
                  </Field>
                </div>
                <Field label="City" error={errors.shipping_city} required>
                  <input
                    type="text"
                    value={shippingAddr.city}
                    onChange={(e) => setShippingAddr({ ...shippingAddr, city: e.target.value })}
                    className="input"
                    placeholder="New York"
                  />
                </Field>
                <Field label="State / Province" error={errors.shipping_state} required>
                  <input
                    type="text"
                    value={shippingAddr.state}
                    onChange={(e) => setShippingAddr({ ...shippingAddr, state: e.target.value })}
                    className="input"
                    placeholder="NY"
                  />
                </Field>
                <Field label="Postal Code" error={errors.shipping_postal_code} required>
                  <input
                    type="text"
                    value={shippingAddr.postal_code}
                    onChange={(e) => setShippingAddr({ ...shippingAddr, postal_code: e.target.value })}
                    className="input"
                    placeholder="10001"
                  />
                </Field>
                <Field label="Country" error={errors.shipping_country} required>
                  <input
                    type="text"
                    value={shippingAddr.country}
                    onChange={(e) => setShippingAddr({ ...shippingAddr, country: e.target.value })}
                    className="input"
                    placeholder="United States"
                  />
                </Field>
              </div>
            </motion.section>
          )}

          {/* Payment Method */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="card p-6"
          >
            <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white flex items-center gap-2">
              <Wallet className="h-5 w-5 text-primary-500" /> Payment Method
            </h2>
            <div className="mt-4 grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`flex items-center gap-3 rounded-lg border p-4 text-left transition ${
                  paymentMethod === 'cod'
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/30 ring-1 ring-primary-500'
                    : 'border-gray-200 dark:border-neutral-800 hover:border-gray-300 dark:hover:border-neutral-700'
                }`}
              >
                <Wallet className={`h-5 w-5 ${paymentMethod === 'cod' ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400'}`} />
                <div>
                  <p className="text-sm font-semibold text-neutral-900 dark:text-white">Cash on Delivery</p>
                  <p className="text-xs text-gray-500 dark:text-neutral-400">Pay when you receive</p>
                </div>
                {paymentMethod === 'cod' && <CheckCircle2 className="ml-auto h-5 w-5 text-primary-500" />}
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`flex items-center gap-3 rounded-lg border p-4 text-left transition ${
                  paymentMethod === 'card'
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-950/30 ring-1 ring-primary-500'
                    : 'border-gray-200 dark:border-neutral-800 hover:border-gray-300 dark:hover:border-neutral-700'
                }`}
              >
                <CreditCard className={`h-5 w-5 ${paymentMethod === 'card' ? 'text-primary-600 dark:text-primary-400' : 'text-gray-400'}`} />
                <div>
                  <p className="text-sm font-semibold text-neutral-900 dark:text-white">Card Payment</p>
                  <p className="text-xs text-gray-500 dark:text-neutral-400">Credit / Debit card</p>
                </div>
                {paymentMethod === 'card' && <CheckCircle2 className="ml-auto h-5 w-5 text-primary-500" />}
              </button>
            </div>

            {/* Card fields (demo only) */}
            {paymentMethod === 'card' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                transition={{ duration: 0.3 }}
                className="mt-4 grid sm:grid-cols-2 gap-4"
              >
                <div className="sm:col-span-2">
                  <Field label="Name on Card" error={errors.card_name} required>
                    <input
                      type="text"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      className="input"
                      placeholder="JOHN DOE"
                    />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="Card Number" icon={<CreditCard className="h-4 w-4" />} error={errors.card_number} required>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      className="input"
                      placeholder="4242 4242 4242 4242"
                      inputMode="numeric"
                    />
                  </Field>
                </div>
                <Field label="Expiry (MM/YY)" error={errors.card_expiry} required>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                    className="input"
                    placeholder="12/28"
                    inputMode="numeric"
                  />
                </Field>
                <Field label="CVV" error={errors.card_cvv} required>
                  <input
                    type="text"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    className="input"
                    placeholder="123"
                    inputMode="numeric"
                  />
                </Field>
                <p className="sm:col-span-2 flex items-center gap-1.5 text-xs text-gray-400 dark:text-neutral-500">
                  <Lock className="h-3.5 w-3.5" /> Demo only — do not enter real card details. No payment is processed.
                </p>
              </motion.div>
            )}
          </motion.section>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="card sticky top-24 p-6"
          >
            <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
              Order Summary
            </h2>

            {/* Items */}
            <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => {
                const discountedPrice =
                  item.product.discount > 0
                    ? item.product.price - (item.product.price * item.product.discount) / 100
                    : item.product.price;
                return (
                  <li key={`${item.product.id}-${item.size}-${item.color}`} className="flex gap-3">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-neutral-800">
                      <img
                        src={item.product.images[0] ?? ''}
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-600 px-1 text-[10px] font-bold text-white">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col">
                      <p className="text-sm font-medium text-neutral-900 dark:text-white line-clamp-1">
                        {item.product.name}
                      </p>
                      <div className="flex flex-wrap gap-1 text-xs text-gray-500 dark:text-neutral-400">
                        {item.size && <span>Size: {item.size}</span>}
                        {item.color && <span>• Color: {item.color}</span>}
                      </div>
                      <span className="mt-auto text-sm font-semibold text-neutral-900 dark:text-white">
                        {formatPrice(discountedPrice * item.quantity)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Totals */}
            <dl className="mt-5 space-y-2.5 border-t border-gray-100 dark:border-neutral-800 pt-5">
              <div className="flex items-center justify-between text-sm">
                <dt className="text-gray-500 dark:text-neutral-400">Subtotal</dt>
                <dd className="font-medium text-neutral-900 dark:text-white">{formatPrice(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <dt className="text-success-600 dark:text-success-400">Discount {coupon ? `(${coupon.code})` : ''}</dt>
                  <dd className="font-medium text-success-600 dark:text-success-400">-{formatPrice(discount)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <dt className="text-gray-500 dark:text-neutral-400">Tax (8%)</dt>
                <dd className="font-medium text-neutral-900 dark:text-white">{formatPrice(tax)}</dd>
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
            </dl>

            <div className="mt-4 flex items-center justify-between border-t border-gray-100 dark:border-neutral-800 pt-4">
              <span className="font-display text-base font-semibold text-neutral-900 dark:text-white">Total</span>
              <span className="font-display text-2xl font-bold text-neutral-900 dark:text-white">
                {formatPrice(total)}
              </span>
            </div>

            {/* Place order */}
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full mt-6 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Placing Order...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" /> Place Order
                </>
              )}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-gray-400 dark:text-neutral-500">
              <Lock className="h-3.5 w-3.5" /> Secure 256-bit SSL encryption
            </p>
          </motion.div>
        </div>
      </form>
    </div>
  );
}

/* ---------- Reusable Field ---------- */
interface FieldProps {
  label: string;
  icon?: React.ReactNode;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}

function Field({ label, icon, error, required, children }: FieldProps) {
  return (
    <div>
      <label className="label flex items-center gap-1.5">
        {icon && <span className="text-gray-400 dark:text-neutral-500">{icon}</span>}
        {label}
        {required && <span className="text-error-500">*</span>}
      </label>
      <div className="mt-1">{children}</div>
      {error && <p className="mt-1 text-xs text-error-500">{error}</p>}
    </div>
  );
}
