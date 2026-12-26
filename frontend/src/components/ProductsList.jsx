import { motion } from "framer-motion";
import { Trash2, Star } from "lucide-react";
import { useProductStore } from "../stores/useProductStore";
import { formatGBP, getCategoryBySlug } from "../lib/categories";

const ProductsList = () => {
  const { deleteProduct, toggleFeaturedProduct, products } = useProductStore();

  if (!products.length) {
    return (
      <div className="max-w-4xl mx-auto rounded-2xl border border-stone/80 bg-surface p-10 text-center shadow-card">
        <p className="font-serif text-2xl font-semibold text-bark">
          No products in the shop yet
        </p>
        <p className="mt-1 text-sm text-bark-muted">
          Switch to the Create Product tab to add your first remedy.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      className="bg-surface border border-stone/80 shadow-card rounded-2xl overflow-hidden max-w-4xl mx-auto"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-stone/70">
          <thead className="bg-oat/80">
            <tr>
              <th
                scope="col"
                className="px-6 py-3.5 text-left text-xs font-semibold text-bark-muted uppercase tracking-wider"
              >
                Product
              </th>
              <th
                scope="col"
                className="px-6 py-3.5 text-left text-xs font-semibold text-bark-muted uppercase tracking-wider"
              >
                Price
              </th>
              <th
                scope="col"
                className="px-6 py-3.5 text-left text-xs font-semibold text-bark-muted uppercase tracking-wider"
              >
                Category
              </th>
              <th
                scope="col"
                className="px-6 py-3.5 text-left text-xs font-semibold text-bark-muted uppercase tracking-wider"
              >
                Featured
              </th>
              <th
                scope="col"
                className="px-6 py-3.5 text-left text-xs font-semibold text-bark-muted uppercase tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="bg-surface divide-y divide-stone/50">
            {products.map((product) => {
              const categoryLabel =
                getCategoryBySlug(product.category)?.name || product.category;

              return (
                <tr key={product._id} className="hover:bg-linen/60">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <img
                        className="h-11 w-11 rounded-xl object-cover border border-stone/60 bg-oat shrink-0"
                        src={product.image}
                        alt={product.name}
                      />
                      <span className="text-sm font-medium text-bark">
                        {product.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-bark">
                    {formatGBP(product.price)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex rounded-full bg-sage-soft px-2.5 py-0.5 text-xs font-medium text-sage-deep">
                      {categoryLabel}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      type="button"
                      aria-label={
                        product.isFeatured
                          ? `Remove ${product.name} from featured`
                          : `Mark ${product.name} as featured`
                      }
                      onClick={() => toggleFeaturedProduct(product._id)}
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                        product.isFeatured
                          ? "bg-sand text-bark"
                          : "bg-oat text-bark-subtle hover:bg-stone/70"
                      }`}
                    >
                      <Star
                        className="h-4 w-4"
                        fill={product.isFeatured ? "currentColor" : "none"}
                        aria-hidden="true"
                      />
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      type="button"
                      aria-label={`Delete ${product.name}`}
                      onClick={() => deleteProduct(product._id)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-terracotta hover:bg-terracotta-soft transition-colors"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

export default ProductsList;
