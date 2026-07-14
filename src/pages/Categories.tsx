import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Package, Layers } from 'lucide-react';
import { useCategories, useProducts } from '../hooks/useProducts';

export default function Categories() {
  const { categories, loading } = useCategories();
  const { products } = useProducts();

  // Count products per category
  const countByCategory = (categoryId: string | null): number => {
    if (!categoryId) return 0;
    return products.filter((p) => p.category_id === categoryId).length;
  };

  // Loading skeleton state
  if (loading) {
    return (
      <div className="container-page py-8 md:py-12">
        <div className="mb-6 md:mb-8">
          <div className="h-9 w-48 skeleton rounded-lg" />
          <div className="mt-2 h-4 w-64 skeleton rounded" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden"
            >
              <div className="aspect-[4/3] skeleton" />
              <div className="p-5 space-y-3">
                <div className="h-5 w-2/3 skeleton rounded" />
                <div className="h-4 w-full skeleton rounded" />
                <div className="h-4 w-1/2 skeleton rounded" />
                <div className="h-9 w-full skeleton rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Empty state
  if (categories.length === 0) {
    return (
      <div className="container-page py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto flex max-w-md flex-col items-center justify-center py-16 text-center"
        >
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gray-100 dark:bg-neutral-800">
            <Layers className="h-12 w-12 text-gray-400 dark:text-neutral-500" />
          </div>
          <h1 className="mt-6 font-display text-2xl font-bold text-neutral-900 dark:text-white">
            No categories yet
          </h1>
          <p className="mt-2 text-gray-500 dark:text-neutral-400">
            Categories will appear here once they're added. Check back soon!
          </p>
          <Link to="/shop" className="btn-primary mt-8">
            <Package className="h-4 w-4" /> Browse All Products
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
        className="mb-8 md:mb-10"
      >
        <h1 className="font-display text-3xl md:text-4xl font-bold text-neutral-900 dark:text-white">
          Categories
        </h1>
        <p className="mt-1.5 text-gray-500 dark:text-neutral-400 max-w-2xl">
          Explore our curated collections and find exactly what you're looking for across {categories.length}{' '}
          {categories.length === 1 ? 'category' : 'categories'}.
        </p>
      </motion.div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category, index) => {
          const productCount = countByCategory(category.id);
          return (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.4) }}
            >
              <Link
                to={`/shop?category=${category.slug}`}
                className="group relative block h-full overflow-hidden rounded-2xl border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 transition-all duration-300 hover:shadow-xl hover:border-gray-300 dark:hover:border-neutral-700 hover:-translate-y-1"
              >
                {/* Image */}
                <div className="relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-neutral-800">
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-500/10 via-accent-500/10 to-primary-600/10">
                      <Layers className="h-14 w-14 text-primary-500/40 dark:text-primary-400/40" />
                    </div>
                  )}
                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

                  {/* Featured badge */}
                  {category.is_featured && (
                    <span className="absolute left-3 top-3 badge bg-accent-500 text-white shadow-md">
                      Featured
                    </span>
                  )}

                  {/* Product count badge */}
                  <span className="absolute right-3 top-3 badge bg-white/90 dark:bg-neutral-900/90 text-neutral-800 dark:text-neutral-200 backdrop-blur-sm shadow-sm">
                    <Package className="h-3 w-3" />
                    {productCount} {productCount === 1 ? 'item' : 'items'}
                  </span>

                  {/* Name on image */}
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <h2 className="font-display text-xl font-bold text-white drop-shadow-md">
                      {category.name}
                    </h2>
                  </div>
                </div>

                {/* Body */}
                <div className="p-5">
                  {category.description ? (
                    <p className="text-sm text-gray-600 dark:text-neutral-400 line-clamp-2">
                      {category.description}
                    </p>
                  ) : (
                    <p className="text-sm text-gray-400 dark:text-neutral-500 italic">
                      Explore the {category.name} collection
                    </p>
                  )}

                  {/* CTA */}
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                      Shop {category.name}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 transition-all duration-300 group-hover:translate-x-1 group-hover:bg-primary-600 group-hover:text-white">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* Footer CTA */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-gray-200 dark:border-neutral-800 bg-gradient-to-br from-primary-50 to-accent-50 dark:from-neutral-900 dark:to-neutral-900 p-8 text-center"
      >
        <h2 className="font-display text-xl font-bold text-neutral-900 dark:text-white">
          Can't decide? Browse everything
        </h2>
        <p className="mt-1.5 text-sm text-gray-600 dark:text-neutral-400 max-w-md">
          Explore our full catalog of {products.length} products and use filters to find your perfect match.
        </p>
        <Link to="/shop" className="btn-primary mt-5">
          <Package className="h-4 w-4" /> View All Products
        </Link>
      </motion.div>
    </div>
  );
}
