import { useEffect, useState } from "react";
import { ShoppingBag, ChevronLeft, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";
import { useCartStore } from "../stores/useCartStore";
import { useUserStore } from "../stores/useUserStore";
import { useStoreSettingsStore } from "../stores/useStoreSettingsStore";
import { formatMoney } from "../lib/themes";

const FeaturedProducts = ({ featuredProducts }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(4);

  const { user } = useUserStore();
  const { addToCart } = useCartStore();
  const { settings } = useStoreSettingsStore();

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) setItemsPerPage(1);
      else if (window.innerWidth < 1024) setItemsPerPage(2);
      else if (window.innerWidth < 1280) setItemsPerPage(3);
      else setItemsPerPage(4);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const maxIndex = Math.max(0, featuredProducts.length - itemsPerPage);
  const clampedIndex = Math.min(currentIndex, maxIndex);

  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex);
    }
  }, [currentIndex, maxIndex]);

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => Math.min(maxIndex, prevIndex + itemsPerPage));
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => Math.max(0, prevIndex - itemsPerPage));
  };

  const handleAddToCart = (product) => {
    if (product.inStock === false) return;
    if (!user) {
      toast.error("Please log in to add items to your basket", {
        id: "login-required",
      });
      return;
    }
    addToCart(product);
  };

  const isStartDisabled = clampedIndex === 0;
  const isEndDisabled = clampedIndex >= maxIndex;

  return (
    <section className="py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage-deep">
            Curated Picks
          </p>
          <h2 className="mt-1 font-serif text-4xl sm:text-5xl font-semibold text-bark">
            Featured Products
          </h2>
        </div>

        {featuredProducts.length > itemsPerPage && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevSlide}
              disabled={isStartDisabled}
              aria-label="Previous featured products"
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                isStartDisabled
                  ? "border-stone/60 bg-oat/50 text-clay cursor-not-allowed"
                  : "border-stone bg-surface text-bark hover:bg-sage-deep hover:text-surface hover:border-sage-deep"
              }`}
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={nextSlide}
              disabled={isEndDisabled}
              aria-label="Next featured products"
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${
                isEndDisabled
                  ? "border-stone/60 bg-oat/50 text-clay cursor-not-allowed"
                  : "border-stone bg-surface text-bark hover:bg-sage-deep hover:text-surface hover:border-sage-deep"
              }`}
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div className="overflow-hidden -mx-2">
        <div
          className="flex transition-transform duration-300 ease-out"
          style={{
            transform: `translateX(-${clampedIndex * (100 / itemsPerPage)}%)`,
          }}
        >
          {featuredProducts.map((product) => {
            const isSoldOut = product.inStock === false;
            return (
              <div
                key={product._id}
                className="w-full sm:w-1/2 lg:w-1/3 xl:w-1/4 flex-shrink-0 px-2"
              >
                <article className="flex flex-col h-full rounded-2xl border border-stone/80 bg-surface shadow-card overflow-hidden hover:shadow-soft transition-shadow">
                  <div className="relative overflow-hidden aspect-[4/3] bg-oat">
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      className={`w-full h-full object-cover transition-transform duration-500 ${
                        isSoldOut
                          ? "opacity-75 grayscale-[25%]"
                          : "hover:scale-105"
                      }`}
                    />
                    {isSoldOut && (
                      <span className="absolute top-3 left-3 rounded-full bg-espresso/90 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-surface">
                        Sold Out
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-serif text-xl font-semibold text-bark">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-base font-semibold text-sage-deep mb-4">
                      {formatMoney(product.price, settings.currency)}
                    </p>
                    <button
                      type="button"
                      disabled={isSoldOut}
                      onClick={() => handleAddToCart(product)}
                      className={`mt-auto w-full min-h-[44px] rounded-full text-sm font-medium py-2.5 px-4 transition-colors flex items-center justify-center gap-2 ${
                        isSoldOut
                          ? "bg-oat text-bark-subtle cursor-not-allowed border border-stone"
                          : "bg-sage-deep hover:bg-sage-hover text-surface"
                      }`}
                    >
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      <span>{isSoldOut ? "Sold Out" : "Add to Basket"}</span>
                    </button>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
