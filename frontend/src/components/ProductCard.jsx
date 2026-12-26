import toast from "react-hot-toast";
import { ShoppingBag } from "lucide-react";
import { useUserStore } from "../stores/useUserStore";
import { useCartStore } from "../stores/useCartStore";
import { useStoreSettingsStore } from "../stores/useStoreSettingsStore";
import { formatMoney } from "../lib/themes";

const ProductCard = ({ product }) => {
  const { user } = useUserStore();
  const { addToCart } = useCartStore();
  const { settings } = useStoreSettingsStore();

  const isSoldOut = product.inStock === false;

  const handleAddToCart = () => {
    if (isSoldOut) return;
    if (!user) {
      toast.error("Please log in to add items to your basket", {
        id: "login-required",
      });
      return;
    }
    addToCart(product);
  };

  return (
    <article className="flex w-full flex-col overflow-hidden rounded-2xl border border-stone/80 bg-surface shadow-card hover:shadow-soft transition-shadow duration-300">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-oat">
        <img
          className={`h-full w-full object-cover transition-transform duration-500 ${
            isSoldOut ? "opacity-75 grayscale-[25%]" : "hover:scale-105"
          }`}
          src={product.image}
          alt={product.name}
          loading="lazy"
        />
        {isSoldOut && (
          <span className="absolute top-3 left-3 rounded-full bg-espresso/90 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-surface">
            Sold Out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-serif text-2xl font-semibold text-bark leading-snug">
          {product.name}
        </h3>
        {product.description && (
          <p className="mt-1.5 text-sm text-bark-muted line-clamp-2">
            {product.description}
          </p>
        )}

        <div className="mt-auto pt-4 flex items-center justify-between gap-3">
          <p className="text-lg font-semibold text-bark">
            {formatMoney(product.price, settings.currency)}
          </p>
          <button
            type="button"
            disabled={isSoldOut}
            onClick={handleAddToCart}
            className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 min-h-[44px] text-sm font-medium transition-colors ${
              isSoldOut
                ? "bg-oat text-bark-subtle cursor-not-allowed border border-stone"
                : "bg-sage-deep hover:bg-sage-hover text-surface"
            }`}
          >
            <ShoppingBag size={17} aria-hidden="true" />
            <span>{isSoldOut ? "Sold Out" : "Add to Basket"}</span>
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
