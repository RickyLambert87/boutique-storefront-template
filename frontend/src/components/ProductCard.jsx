import toast from "react-hot-toast";
import { ShoppingBag } from "lucide-react";
import { useUserStore } from "../stores/useUserStore";
import { useCartStore } from "../stores/useCartStore";
import { formatGBP } from "../lib/categories";

const ProductCard = ({ product }) => {
  const { user } = useUserStore();
  const { addToCart } = useCartStore();

  const handleAddToCart = () => {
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
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          src={product.image}
          alt={product.name}
          loading="lazy"
        />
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
            {formatGBP(product.price)}
          </p>
          <button
            type="button"
            onClick={handleAddToCart}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-sage-deep px-4 py-2.5 min-h-[44px] text-sm font-medium text-surface hover:bg-sage-hover transition-colors"
          >
            <ShoppingBag size={17} aria-hidden="true" />
            <span>Add to Basket</span>
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
