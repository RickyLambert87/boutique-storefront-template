import { Minus, Plus, Trash2 } from "lucide-react";
import { useCartStore } from "../stores/useCartStore";
import { useStoreSettingsStore } from "../stores/useStoreSettingsStore";
import { formatMoney } from "../lib/themes";

const CartItem = ({ item }) => {
  const { removeFromCart, updateQuantity } = useCartStore();
  const { settings } = useStoreSettingsStore();

  const lineTotal = item.price * item.quantity;

  return (
    <div className="rounded-2xl border border-stone/80 bg-surface p-4 shadow-card sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4 flex-1 min-w-0">
          <img
            className="h-24 w-24 shrink-0 rounded-xl object-cover bg-oat border border-stone/50"
            src={item.image}
            alt={item.name}
          />

          <div className="min-w-0 flex-1 space-y-1.5">
            <h3 className="font-serif text-xl font-semibold text-bark">
              {item.name}
            </h3>
            {item.description && (
              <p className="text-sm text-bark-muted line-clamp-2">
                {item.description}
              </p>
            )}
            <button
              type="button"
              aria-label={`Remove ${item.name} from basket`}
              onClick={() => removeFromCart(item._id)}
              className="inline-flex items-center gap-1.5 pt-1 text-xs font-medium text-terracotta hover:text-terracotta-hover transition-colors"
            >
              <Trash2 size={15} aria-hidden="true" />
              <span>Remove</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between sm:flex-col sm:items-end gap-3 border-t border-stone/50 pt-3 sm:border-0 sm:pt-0">
          <div className="inline-flex items-center gap-2 rounded-full border border-stone bg-linen px-1.5 py-1">
            <button
              type="button"
              aria-label={`Decrease quantity of ${item.name}`}
              onClick={() => updateQuantity(item._id, item.quantity - 1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface text-bark hover:bg-oat transition-colors"
            >
              <Minus size={14} aria-hidden="true" />
            </button>
            <span className="min-w-[24px] text-center text-sm font-semibold text-bark">
              {item.quantity}
            </span>
            <button
              type="button"
              aria-label={`Increase quantity of ${item.name}`}
              onClick={() => updateQuantity(item._id, item.quantity + 1)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface text-bark hover:bg-oat transition-colors"
            >
              <Plus size={14} aria-hidden="true" />
            </button>
          </div>

          <div className="text-right">
            <p className="text-base font-bold text-bark">
              {formatMoney(lineTotal, settings.currency)}
            </p>
            {item.quantity > 1 && (
              <p className="text-xs text-bark-subtle">
                {formatMoney(item.price, settings.currency)} each
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
