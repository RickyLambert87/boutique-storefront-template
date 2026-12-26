import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useProductStore } from "../stores/useProductStore";
import { useStoreSettingsStore } from "../stores/useStoreSettingsStore";
import ProductCard from "../components/ProductCard";
import LoadingSpinner from "../components/LoadingSpinner";
import { findCategoryBySlug } from "../lib/categories";

const CategoryPage = () => {
  const { fetchProductsByCategory, products, loading } = useProductStore();
  const { settings } = useStoreSettingsStore();
  const { category } = useParams();

  useEffect(() => {
    if (category) {
      fetchProductsByCategory(category);
    }
  }, [fetchProductsByCategory, category]);

  const categoryInfo = findCategoryBySlug(settings, category);
  const heading =
    categoryInfo?.name ||
    (category
      ? category
          .split("-")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ")
      : "Shop");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-bark-muted hover:text-sage-deep transition-colors"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Categories</span>
        </Link>
      </div>

      <motion.div
        className="text-center max-w-2xl mx-auto mb-12"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-bark">
          {heading}
        </h1>
        {categoryInfo?.description && (
          <p className="mt-3 text-base text-bark-muted">
            {categoryInfo.description}
          </p>
        )}
      </motion.div>

      {loading ? (
        <LoadingSpinner fullScreen={false} />
      ) : products.length === 0 ? (
        <div className="max-w-lg mx-auto rounded-2xl border border-stone/80 bg-surface p-10 text-center shadow-card">
          <h2 className="font-serif text-2xl font-semibold text-bark">
            No items in this collection yet
          </h2>
          <p className="mt-2 text-sm text-bark-muted">
            New products are being added to this section. Explore the rest of{" "}
            {settings.storeName} in the meantime.
          </p>
          <Link
            to={category === "all-products" ? "/" : "/category/all-products"}
            className="mt-6 inline-flex items-center justify-center min-h-[44px] rounded-full bg-sage-deep hover:bg-sage-hover px-6 py-2.5 text-sm font-semibold text-surface transition-colors"
          >
            {category === "all-products" ? "Return Home" : "Browse All Products"}
          </Link>
        </div>
      ) : (
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default CategoryPage;
