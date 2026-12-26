import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Leaf } from "lucide-react";
import CategoryItem from "../components/CategoryItem";
import FeaturedProducts from "../components/FeaturedProducts";
import { useProductStore } from "../stores/useProductStore";
import { useStoreSettingsStore } from "../stores/useStoreSettingsStore";
import { buildHomeCategories } from "../lib/categories";

const HomePage = () => {
  const { fetchFeaturedProducts, products, loading } = useProductStore();
  const { settings } = useStoreSettingsStore();

  useEffect(() => {
    fetchFeaturedProducts();
  }, [fetchFeaturedProducts]);

  const categories = buildHomeCategories(settings);
  const secondarySlug =
    settings.heroSecondarySlug || settings.categories?.[0]?.slug || "all-products";

  return (
    <div className="relative">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 sm:pt-16 sm:pb-12">
        <div className="max-w-3xl mx-auto text-center">
          {settings.heroBadge && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sage/30 bg-sage-soft px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-sage-deep">
              <Leaf size={13} aria-hidden="true" />
              <span>{settings.heroBadge}</span>
            </span>
          )}

          <h1 className="mt-5 font-serif text-5xl sm:text-6xl font-semibold text-bark tracking-tight leading-[1.08]">
            {settings.heroTitle}
          </h1>

          {settings.heroSubtitle && (
            <p className="mt-4 text-base sm:text-lg text-bark-muted max-w-2xl mx-auto leading-relaxed">
              {settings.heroSubtitle}
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/category/all-products"
              className="inline-flex items-center gap-2 min-h-[46px] rounded-full bg-sage-deep hover:bg-sage-hover px-6 py-3 text-sm font-semibold text-surface transition-colors shadow-sm"
            >
              <span>{settings.heroPrimaryCta || "Shop All Products"}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>

            {settings.heroSecondaryCta && (
              <Link
                to={`/category/${secondarySlug}`}
                className="inline-flex items-center gap-2 min-h-[46px] rounded-full border border-stone bg-surface hover:bg-oat px-6 py-3 text-sm font-semibold text-bark transition-colors"
              >
                <span>{settings.heroSecondaryCta}</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 text-center sm:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage-deep">
            Shop by Collection
          </p>
          <h2 className="mt-1 font-serif text-4xl font-semibold text-bark">
            Explore Our Categories
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => (
            <CategoryItem category={category} key={category.slug} />
          ))}
        </div>

        {!loading && products.length > 0 && (
          <FeaturedProducts featuredProducts={products} />
        )}
      </section>
    </div>
  );
};

export default HomePage;
