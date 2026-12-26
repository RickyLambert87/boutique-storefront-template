import { useState } from "react";
import { motion } from "framer-motion";
import { Trash2, Star, Pencil, X, Upload, Loader } from "lucide-react";
import toast from "react-hot-toast";
import { useProductStore } from "../stores/useProductStore";
import { useStoreSettingsStore } from "../stores/useStoreSettingsStore";
import { findCategoryBySlug } from "../lib/categories";
import { formatMoney, getCurrencyMeta } from "../lib/themes";

const ProductsList = () => {
  const {
    deleteProduct,
    toggleFeaturedProduct,
    updateProduct,
    products,
    loading,
  } = useProductStore();
  const { settings } = useStoreSettingsStore();

  const [editingProduct, setEditingProduct] = useState(null);

  const categories = settings.categories || [];
  const currencyMeta = getCurrencyMeta(settings.currency);

  const openEditor = (product) => {
    setEditingProduct({
      _id: product._id,
      name: product.name,
      description: product.description || "",
      price: String(product.price),
      category: product.category,
      image: product.image,
      inStock: product.inStock !== false,
    });
  };

  const handleEditImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Please choose an image smaller than 5 MB");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setEditingProduct((prev) =>
        prev ? { ...prev, image: reader.result } : prev
      );
    };
    reader.readAsDataURL(file);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;

    const ok = await updateProduct(editingProduct._id, {
      name: editingProduct.name,
      description: editingProduct.description,
      price: Number(editingProduct.price),
      category: editingProduct.category,
      image: editingProduct.image,
      inStock: editingProduct.inStock,
    });

    if (ok) {
      setEditingProduct(null);
    }
  };

  const handleDelete = (product) => {
    if (
      window.confirm(
        `Delete "${product.name}" permanently from your shop? This cannot be undone.`
      )
    ) {
      deleteProduct(product._id);
    }
  };

  if (!products.length) {
    return (
      <div className="max-w-4xl mx-auto rounded-2xl border border-stone/80 bg-surface p-10 text-center shadow-card">
        <p className="font-serif text-2xl font-semibold text-bark">
          No products in the shop yet
        </p>
        <p className="mt-1 text-sm text-bark-muted">
          Switch to the Create Product tab to add your first item.
        </p>
      </div>
    );
  }

  return (
    <>
      <motion.div
        className="bg-surface border border-stone/80 shadow-card rounded-2xl overflow-hidden max-w-5xl mx-auto"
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
                  className="px-5 py-3.5 text-left text-xs font-semibold text-bark-muted uppercase tracking-wider"
                >
                  Product
                </th>
                <th
                  scope="col"
                  className="px-5 py-3.5 text-left text-xs font-semibold text-bark-muted uppercase tracking-wider"
                >
                  Price
                </th>
                <th
                  scope="col"
                  className="px-5 py-3.5 text-left text-xs font-semibold text-bark-muted uppercase tracking-wider"
                >
                  Category
                </th>
                <th
                  scope="col"
                  className="px-5 py-3.5 text-left text-xs font-semibold text-bark-muted uppercase tracking-wider"
                >
                  Stock
                </th>
                <th
                  scope="col"
                  className="px-5 py-3.5 text-left text-xs font-semibold text-bark-muted uppercase tracking-wider"
                >
                  Featured
                </th>
                <th
                  scope="col"
                  className="px-5 py-3.5 text-left text-xs font-semibold text-bark-muted uppercase tracking-wider"
                >
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="bg-surface divide-y divide-stone/50">
              {products.map((product) => {
                const categoryLabel =
                  findCategoryBySlug(settings, product.category)?.name ||
                  product.category;
                const inStock = product.inStock !== false;

                return (
                  <tr key={product._id} className="hover:bg-linen/60">
                    <td className="px-5 py-4 whitespace-nowrap">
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
                    <td className="px-5 py-4 whitespace-nowrap text-sm font-medium text-bark">
                      {formatMoney(product.price, settings.currency)}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="inline-flex rounded-full bg-sage-soft px-2.5 py-0.5 text-xs font-medium text-sage-deep">
                        {categoryLabel}
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          updateProduct(product._id, { inStock: !inStock })
                        }
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                          inStock
                            ? "bg-sage-soft text-sage-deep hover:bg-stone/40"
                            : "bg-terracotta-soft text-terracotta hover:bg-terracotta/20"
                        }`}
                      >
                        {inStock ? "In Stock" : "Sold Out"}
                      </button>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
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
                    <td className="px-5 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Edit ${product.name}`}
                          onClick={() => openEditor(product)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-bark-muted hover:bg-oat hover:text-bark transition-colors"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${product.name}`}
                          onClick={() => handleDelete(product)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-terracotta hover:bg-terracotta-soft transition-colors"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Edit Product Modal */}
      {editingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-product-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/50 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-stone bg-surface p-6 shadow-soft">
            <div className="flex items-center justify-between mb-5">
              <h3
                id="edit-product-title"
                className="font-serif text-3xl font-semibold text-bark"
              >
                Edit Product
              </h3>
              <button
                type="button"
                aria-label="Close editor"
                onClick={() => setEditingProduct(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-bark-muted hover:bg-oat"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label
                  htmlFor="edit-name"
                  className="block text-sm font-medium text-bark mb-1"
                >
                  Product Name
                </label>
                <input
                  id="edit-name"
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      name: e.target.value,
                    })
                  }
                  className="block w-full min-h-[44px] bg-linen border border-stone rounded-xl py-2.5 px-3.5 text-sm text-bark focus:bg-surface focus:outline-none focus:border-sage-deep"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-desc"
                  className="block text-sm font-medium text-bark mb-1"
                >
                  Description
                </label>
                <textarea
                  id="edit-desc"
                  rows="3"
                  required
                  value={editingProduct.description}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      description: e.target.value,
                    })
                  }
                  className="block w-full bg-linen border border-stone rounded-xl py-2.5 px-3.5 text-sm text-bark focus:bg-surface focus:outline-none focus:border-sage-deep"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="edit-price"
                    className="block text-sm font-medium text-bark mb-1"
                  >
                    Price ({currencyMeta.label})
                  </label>
                  <input
                    id="edit-price"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={editingProduct.price}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        price: e.target.value,
                      })
                    }
                    className="block w-full min-h-[44px] bg-linen border border-stone rounded-xl py-2.5 px-3.5 text-sm text-bark focus:bg-surface focus:outline-none focus:border-sage-deep"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-category"
                    className="block text-sm font-medium text-bark mb-1"
                  >
                    Category
                  </label>
                  <select
                    id="edit-category"
                    required
                    value={editingProduct.category}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value,
                      })
                    }
                    className="block w-full min-h-[44px] bg-linen border border-stone rounded-xl py-2.5 px-3.5 text-sm text-bark focus:bg-surface focus:outline-none focus:border-sage-deep"
                  >
                    {categories.map((category) => (
                      <option key={category.slug} value={category.slug}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={editingProduct.inStock}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      inStock: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-stone accent-sage-deep"
                />
                <span className="text-sm text-bark">
                  In stock and available to buy
                </span>
              </label>

              <div className="flex items-center gap-4">
                <img
                  src={editingProduct.image}
                  alt={editingProduct.name}
                  className="h-14 w-14 rounded-xl object-cover border border-stone bg-oat"
                />
                <input
                  type="file"
                  id="edit-product-image"
                  className="sr-only"
                  accept="image/*"
                  onChange={handleEditImageChange}
                />
                <label
                  htmlFor="edit-product-image"
                  className="cursor-pointer inline-flex items-center gap-2 min-h-[42px] bg-oat hover:bg-stone/70 py-2 px-4 border border-stone rounded-full text-sm font-medium text-bark transition-colors"
                >
                  <Upload size={15} aria-hidden="true" />
                  <span>Replace Image</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="min-h-[44px] px-5 rounded-full border border-stone bg-linen hover:bg-oat text-sm font-medium text-bark transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="min-h-[44px] px-6 rounded-full bg-sage-deep hover:bg-sage-hover text-sm font-semibold text-surface transition-colors inline-flex items-center gap-2 disabled:opacity-60"
                >
                  {loading && (
                    <Loader size={15} className="animate-spin" aria-hidden="true" />
                  )}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ProductsList;
