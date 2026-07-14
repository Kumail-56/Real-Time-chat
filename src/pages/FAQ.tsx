import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  Search,
  HelpCircle,
  MessageSquare,
  Package,
  Truck,
  RotateCcw,
  User,
  CreditCard,
  ArrowRight,
  X,
} from 'lucide-react';

interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

const categories = [
  { id: 'all', label: 'All', icon: HelpCircle },
  { id: 'orders', label: 'Orders', icon: Package },
  { id: 'shipping', label: 'Shipping', icon: Truck },
  { id: 'returns', label: 'Returns', icon: RotateCcw },
  { id: 'account', label: 'Account', icon: User },
  { id: 'payment', label: 'Payment', icon: CreditCard },
];

const faqs: FAQItem[] = [
  {
    id: '1',
    category: 'orders',
    question: 'How can I track my order?',
    answer:
      'Once your order ships, you will receive a tracking number via email. You can also track your order anytime by logging into your account and visiting the "Orders" page, where real-time status updates are available for every purchase.',
  },
  {
    id: '2',
    category: 'orders',
    question: 'Can I modify or cancel my order after placing it?',
    answer:
      'Orders can be modified or cancelled within 1 hour of placement. Go to your account, find the order, and click "Cancel" or "Edit." After the 1-hour window, the order enters processing and can no longer be changed, but you can still return items after delivery.',
  },
  {
    id: '3',
    category: 'orders',
    question: 'What if I received a damaged or incorrect item?',
    answer:
      'We are sorry for the inconvenience! If you received a damaged or incorrect item, please contact our support team within 48 hours of delivery with a photo of the product. We will arrange a free replacement or full refund right away.',
  },
  {
    id: '4',
    category: 'shipping',
    question: 'How long does shipping take?',
    answer:
      'Standard shipping takes 3–5 business days within the continental US. Express shipping (1–2 business days) and overnight options are available at checkout. International shipping times vary by destination, typically 7–14 business days.',
  },
  {
    id: '5',
    category: 'shipping',
    question: 'Do you offer free shipping?',
    answer:
      'Yes! We offer free standard shipping on all orders over $50 within the US. Orders under $50 have a flat shipping rate of $5.99. Free express shipping is available for LUXE Premium members on orders over $100.',
  },
  {
    id: '6',
    category: 'shipping',
    question: 'Do you ship internationally?',
    answer:
      'Yes, we ship to over 45 countries worldwide. International shipping costs are calculated at checkout based on destination and package weight. Please note that customs duties and import taxes may apply and are the responsibility of the buyer.',
  },
  {
    id: '7',
    category: 'returns',
    question: 'What is your return policy?',
    answer:
      'We offer a 30-day return policy on most items. Products must be unused, in original packaging, and accompanied by a receipt or proof of purchase. Certain categories like personal care items and final-sale products are non-returnable.',
  },
  {
    id: '8',
    category: 'returns',
    question: 'How do I start a return?',
    answer:
      'To start a return, log into your account, go to "Orders," select the item you want to return, and click "Request Return." Follow the prompts to print your free return shipping label. Drop off the package at any authorized carrier location.',
  },
  {
    id: '9',
    category: 'returns',
    question: 'How long does it take to process a refund?',
    answer:
      'Once we receive your returned item, it takes 1–2 business days to inspect. Refunds are then issued to your original payment method within 3–5 business days. You will receive an email confirmation when the refund is processed.',
  },
  {
    id: '10',
    category: 'account',
    question: 'How do I create an account?',
    answer:
      'Click "Sign Up" in the top navigation, enter your name, email, and create a password. You will receive a verification email — click the link to activate your account. It takes less than a minute and gives you access to order history, wishlists, and faster checkout.',
  },
  {
    id: '11',
    category: 'account',
    question: 'I forgot my password. What should I do?',
    answer:
      'Click "Login" then "Forgot Password?" Enter your email address and we will send you a reset link. The link is valid for 1 hour. If you do not see the email, check your spam folder or contact support for assistance.',
  },
  {
    id: '12',
    category: 'payment',
    question: 'What payment methods do you accept?',
    answer:
      'We accept all major credit cards (Visa, Mastercard, American Express, Discover), PayPal, Apple Pay, Google Pay, and Shop Pay. For orders over $99, we also offer Buy Now, Pay Later through Klarna in 4 interest-free installments.',
  },
  {
    id: '13',
    category: 'payment',
    question: 'Is my payment information secure?',
    answer:
      'Absolutely. We use industry-standard SSL encryption to protect your data. Payment processing is handled by PCI-compliant providers, and we never store your full credit card number on our servers. Your security is our top priority.',
  },
];

export default function FAQ() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return faqs.filter((faq) => {
      const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q || faq.question.toLowerCase().includes(q) || faq.answer.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-950 via-primary-900 to-neutral-950 dark:from-primary-950 dark:via-primary-900 dark:to-neutral-950">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-20 h-72 w-72 rounded-full bg-primary-500 blur-3xl" />
          <div className="absolute bottom-10 right-20 h-96 w-96 rounded-full bg-accent-500 blur-3xl" />
        </div>
        <div className="container-page relative py-16 md:py-24">
          <div className="max-w-2xl mx-auto text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <span className="badge bg-white/10 text-primary-200 backdrop-blur border border-white/10 mb-4">
                <HelpCircle className="h-3 w-3" /> Help Center
              </span>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-white leading-tight text-balance">
                Frequently Asked Questions
              </h1>
              <p className="mt-4 text-lg text-primary-100">
                Find answers to common questions about orders, shipping, returns, and more.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Search & Categories */}
      <section className="container-page py-10">
        {/* Search */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-neutral-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions..."
              className="input pl-12 pr-10"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-neutral-700 dark:hover:text-neutral-300"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                activeCategory === cat.id
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-gray-200 dark:hover:bg-neutral-700'
              }`}
            >
              <cat.icon className="h-4 w-4" />
              {cat.label}
            </button>
          ))}
        </div>

        {/* FAQ List */}
        <div className="max-w-3xl mx-auto space-y-3">
          {filtered.length === 0 ? (
            <div className="card p-10 text-center">
              <HelpCircle className="mx-auto h-10 w-10 text-gray-300 dark:text-neutral-700 mb-3" />
              <p className="font-medium">No questions found</p>
              <p className="text-sm text-gray-500 dark:text-neutral-400 mt-1">
                Try a different search term or category.
              </p>
            </div>
          ) : (
            filtered.map((faq, i) => {
              const isOpen = openId === faq.id;
              return (
                <motion.div
                  key={faq.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                  className="card overflow-hidden"
                >
                  <button
                    onClick={() => toggle(faq.id)}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left"
                  >
                    <span className="font-medium pr-2">{faq.question}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-gray-400 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-5 text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="container-page py-16">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-700 to-primary-900 p-8 md:p-12">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-accent-500/20 blur-2xl" />
          <div className="relative text-center max-w-2xl mx-auto">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white/10 backdrop-blur">
              <MessageSquare className="h-7 w-7 text-white" />
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Still Need Help?</h2>
            <p className="mt-3 text-primary-100">
              Our support team is available Monday through Friday, 9am to 6pm PST. We typically respond within 24
              hours.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to="/contact" className="btn bg-white text-primary-700 hover:bg-primary-50 px-6 py-3 text-base">
                Contact Support <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/shop"
                className="btn border border-white/20 text-white hover:bg-white/10 px-6 py-3 text-base backdrop-blur"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
