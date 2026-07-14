import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Zap, TrendingUp, Sparkles, Award, Tag, Star, Quote } from 'lucide-react';
import { useProducts, useCategories } from '../hooks/useProducts';
import ProductCard from '../components/ProductCard';
import ProductCardSkeleton from '../components/ProductCardSkeleton';
import type { Product } from '../types';

interface HomeProps {
  onQuickView: (product: Product) => void;
}

const testimonials = [
  { name: 'Sarah Johnson', role: 'Verified Buyer', rating: 5, text: 'Absolutely love the quality and fast shipping. LUXE has become my go-to for everything from electronics to fashion. The customer service is outstanding.', avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=100' },
  { name: 'Michael Chen', role: 'Premium Member', rating: 5, text: 'The product selection is incredible and the prices are unbeatable. I have been shopping here for over a year and never had a bad experience.', avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=100' },
  { name: 'Emily Davis', role: 'Verified Buyer', rating: 4, text: 'Beautiful website, easy checkout, and my orders always arrive on time. The flash sales are amazing — I scored a great deal on earbuds!', avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=100' },
];

const brands = ['Aurora Audio', 'Quantum', 'Nimbus', 'Pulse', 'Stride', 'Horizon', 'Glow Lab', 'Nordic Home'];

export default function Home({ onQuickView }: HomeProps) {
  const { products: featured, loading: featuredLoading } = useProducts({ flags: ['is_featured'], limit: 8 });
  const { products: trending, loading: trendingLoading } = useProducts({ flags: ['is_trending'], sort: 'popularity', limit: 4 });
  const { products: newArrivals, loading: newLoading } = useProducts({ sort: 'newest', limit: 4 });
  const { products: bestSellers, loading: bestLoading } = useProducts({ flags: ['is_best_seller'], sort: 'popularity', limit: 4 });
  const { products: flashSale, loading: flashLoading } = useProducts({ flags: ['is_flash_sale'], limit: 4 });
  const { categories, loading: catLoading } = useCategories();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-950 via-primary-900 to-neutral-950 dark:from-primary-950 dark:via-primary-900 dark:to-neutral-950">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-20 h-72 w-72 rounded-full bg-primary-500 blur-3xl" />
          <div className="absolute bottom-10 right-20 h-96 w-96 rounded-full bg-accent-500 blur-3xl" />
        </div>
        <div className="container-page relative py-20 md:py-32">
          <div className="max-w-2xl">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <span className="badge bg-white/10 text-primary-200 backdrop-blur border border-white/10 mb-4">
                <Sparkles className="h-3 w-3" /> New Season Collection
              </span>
              <h1 className="font-display text-4xl md:text-6xl font-bold text-white leading-tight text-balance">
                Discover Premium Products for <span className="clip-text bg-gradient-to-r from-primary-300 to-accent-300 bg-clip-text">Modern Living</span>
              </h1>
              <p className="mt-6 text-lg text-primary-100 max-w-xl">
                Shop the latest electronics, fashion, home goods, and more. Curated quality, unbeatable prices, and lightning-fast delivery.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/shop" className="btn bg-white text-primary-700 hover:bg-primary-50 px-6 py-3 text-base">
                  Shop Now <ArrowRight className="h-5 w-5" />
                </Link>
                <Link to="/categories" className="btn border border-white/20 text-white hover:bg-white/10 px-6 py-3 text-base backdrop-blur">
                  Browse Categories
                </Link>
              </div>
            </motion.div>

            {/* Stats */}
            <div className="mt-12 grid grid-cols-3 gap-6 max-w-md">
              {[
                { value: '10K+', label: 'Products' },
                { value: '50K+', label: 'Happy Customers' },
                { value: '4.8★', label: 'Avg Rating' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-sm text-primary-200">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-bold">Shop by Category</h2>
            <p className="mt-1 text-gray-500 dark:text-neutral-400">Find exactly what you need</p>
          </div>
          <Link to="/categories" className="hidden sm:flex items-center gap-1 text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {catLoading
            ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="aspect-square skeleton rounded-xl" />)
            : categories.map((cat, i) => (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                >
                  <Link
                    to={`/shop?category=${cat.slug}`}
                    className="group relative block aspect-square overflow-hidden rounded-xl bg-gray-100 dark:bg-neutral-800"
                  >
                    {cat.image && (
                      <img src={cat.image} alt={cat.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <h3 className="text-sm font-semibold text-white">{cat.name}</h3>
                    </div>
                  </Link>
                </motion.div>
              ))}
        </div>
      </section>

      {/* Flash Sale */}
      {flashSale.length > 0 && (
        <section className="container-page py-8">
          <div className="rounded-2xl bg-gradient-to-r from-accent-500 to-accent-700 p-6 md:p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 backdrop-blur">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">Flash Sale</h2>
                  <p className="text-accent-100 text-sm">Limited time deals — Hurry up!</p>
                </div>
              </div>
              <Link to="/shop?sort=price-asc" className="hidden md:flex items-center gap-1 text-sm font-medium text-white hover:underline">
                View All <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {flashLoading
                ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
                : flashSale.map((p) => <ProductCard key={p.id} product={p} onQuickView={onQuickView} />)}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="container-page py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-bold">Featured Products</h2>
            <p className="mt-1 text-gray-500 dark:text-neutral-400">Handpicked just for you</p>
          </div>
          <Link to="/shop" className="hidden sm:flex items-center gap-1 text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {featuredLoading
            ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : featured.map((p) => <ProductCard key={p.id} product={p} onQuickView={onQuickView} />)}
        </div>
      </section>

      {/* Special Offer Banner */}
      <section className="container-page py-8">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-700 to-primary-900 p-8 min-h-[200px] flex flex-col justify-center">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
            <Tag className="h-8 w-8 text-primary-200 mb-3" />
            <h3 className="font-display text-2xl font-bold text-white">Up to 50% Off</h3>
            <p className="mt-2 text-primary-100">Electronics Mega Sale — This week only</p>
            <Link to="/shop?category=electronics" className="mt-4 btn bg-white text-primary-700 hover:bg-primary-50 w-fit">
              Shop Deals <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-neutral-800 to-neutral-950 p-8 min-h-[200px] flex flex-col justify-center">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent-500/20 blur-2xl" />
            <Sparkles className="h-8 w-8 text-accent-300 mb-3" />
            <h3 className="font-display text-2xl font-bold text-white">New Arrivals</h3>
            <p className="mt-2 text-neutral-300">Fresh styles just dropped — Be the first to own</p>
            <Link to="/shop?sort=newest" className="mt-4 btn bg-accent-500 text-white hover:bg-accent-600 w-fit">
              Explore <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Trending */}
      <section className="container-page py-16">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-primary-600 dark:text-primary-400" />
            <h2 className="font-display text-2xl md:text-3xl font-bold">Trending Now</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {trendingLoading
            ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : trending.map((p) => <ProductCard key={p.id} product={p} onQuickView={onQuickView} />)}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="container-page py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-accent-500" />
            <h2 className="font-display text-2xl md:text-3xl font-bold">New Arrivals</h2>
          </div>
          <Link to="/shop?sort=newest" className="hidden sm:flex items-center gap-1 text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {newLoading
            ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : newArrivals.map((p) => <ProductCard key={p.id} product={p} onQuickView={onQuickView} />)}
        </div>
      </section>

      {/* Best Sellers */}
      <section className="container-page py-16">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <Award className="h-6 w-6 text-warning-500" />
            <h2 className="font-display text-2xl md:text-3xl font-bold">Best Sellers</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {bestLoading
            ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : bestSellers.map((p) => <ProductCard key={p.id} product={p} onQuickView={onQuickView} />)}
        </div>
      </section>

      {/* Brands */}
      <section className="container-page py-12">
        <div className="text-center mb-8">
          <h2 className="font-display text-2xl md:text-3xl font-bold">Top Brands</h2>
          <p className="mt-1 text-gray-500 dark:text-neutral-400">Trusted by thousands of customers</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
          {brands.map((brand) => (
            <div key={brand} className="flex items-center justify-center rounded-xl border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 py-6 px-4 hover:shadow-md transition">
              <span className="font-display font-bold text-lg text-neutral-700 dark:text-neutral-300">{brand}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="container-page py-16">
        <div className="text-center mb-10">
          <h2 className="font-display text-2xl md:text-3xl font-bold">What Our Customers Say</h2>
          <p className="mt-1 text-gray-500 dark:text-neutral-400">Real reviews from real customers</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="card p-6"
            >
              <Quote className="h-8 w-8 text-primary-200 dark:text-primary-800 mb-3" />
              <div className="flex gap-0.5 mb-3">
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star key={s} className={`h-4 w-4 ${s < t.rating ? 'fill-warning-400 text-warning-400' : 'text-gray-300 dark:text-neutral-700'}`} />
                ))}
              </div>
              <p className="text-sm text-neutral-700 dark:text-neutral-300 mb-4">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <img src={t.avatar} alt={t.name} className="h-10 w-10 rounded-full object-cover" />
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-gray-500 dark:text-neutral-400">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
