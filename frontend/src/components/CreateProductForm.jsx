import { useState } from "react";
import { motion } from "framer-motion";
import { PlusCircle, Upload, Loader } from "lucide-react";
import toast from "react-hot-toast";
import { useProductStore } from "../stores/useProductStore";
import { useStoreSettingsStore } from "../stores/useStoreSettingsStore";
import { getCurrencyMeta } from "../lib/themes";

const INITIAL_PRODUCT = {
  name: "",
  description: "",
  price: "",
  category: "",
  image: "",
  inStock: true,
};

const CreateProductForm = () => {
  const [newProduct, setNewProduct] = useState(INITIAL_PRODUCT);
  const { createProduct, loading } = useProductStore();
  const { settings } = useStoreSettingsStore();

  const categories = settings.categories || [];
  const currencyMeta = getCurrencyMeta(settings.currency);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newProduct.image) {
      toast.error("Please upload a product image first");
      return;
    }

    const created = await createProduct({
      ...newProduct,
      price: Number(newProduct.price),
    });

    if (created) {
      setNewProduct(INITIAL_PRODUCT);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Please choose an image smaller than 5 MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setNewProduct((prev) => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <motion.div
      className="bg-surface border border-stone/80 shadow-card rounded-2xl p-6 sm:p-8 mb-8 max-w-xl mx-auto"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="font-serif text-3xl font-semibold mb-6 text-bark">
        Create New Product
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-bark mb-1"
          >
            Product Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={newProduct.name}
            onChange={(e) =>
              setNewProduct({ ...newProduct, name: e.target.value })
            }
            placeholder="e.g. Chamomile Night Balm"
            className="block w-full min-h-[44px] bg-linen border border-stone rounded-xl py-2.5 px-3.5 text-sm text-bark focus:bg-surface focus:outline-none focus:border-sage-deep"
            required
          />
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-bark mb-1"
          >
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={newProduct.description}
            onChange={(e) =>
              setNewProduct({ ...newProduct, description: e.target.value })
            }
            rows="3"
            placeholder="Describe key ingredients, sizing, or how to use it..."
            className="block w-full bg-linen border border-stone rounded-xl py-2.5 px-3.5 text-sm text-bark focus:bg-surface focus:outline-none focus:border-sage-deep"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="price"
              className="block text-sm font-medium text-bark mb-1"
            >
              Price ({currencyMeta.label})
            </label>
            <input
              type="number"
              id="price"
              name="price"
              min="0"
              step="0.01"
              value={newProduct.price}
              onChange={(e) =>
                setNewProduct({ ...newProduct, price: e.target.value })
              }
              placeholder="18.50"
              className="block w-full min-h-[44px] bg-linen border border-stone rounded-xl py-2.5 px-3.5 text-sm text-bark focus:bg-surface focus:outline-none focus:border-sage-deep"
              required
            />
          </div>

          <div>
            <label
              htmlFor="category"
              className="block text-sm font-medium text-bark mb-1"
            >
              Category
            </label>
            <select
              id="category"
              name="category"
              value={newProduct.category}
              onChange={(e) =>
                setNewProduct({ ...newProduct, category: e.target.value })
              }
              className="block w-full min-h-[44px] bg-linen border border-stone rounded-xl py-2.5 px-3.5 text-sm text-bark focus:bg-surface focus:outline-none focus:border-sage-deep"
              required
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={newProduct.inStock}
            onChange={(e) =>
              setNewProduct({ ...newProduct, inStock: e.target.checked })
            }
            className="h-4 w-4 rounded border-stone accent-sage-deep"
          />
          <span className="text-sm text-bark">
            In stock and available for customers to buy
          </span>
        </label>

        <div className="pt-1 flex flex-wrap items-center gap-4">
          <input
            type="file"
            id="image"
            className="sr-only"
            accept="image/*"
            onChange={handleImageChange}
          />
          <label
            htmlFor="image"
            className="cursor-pointer inline-flex items-center gap-2 min-h-[44px] bg-oat hover:bg-stone/70 py-2 px-4 border border-stone rounded-full text-sm font-medium text-bark transition-colors"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{newProduct.image ? "Change Image" : "Upload Image"}</span>
          </label>

          {newProduct.image && (
            <div className="flex items-center gap-2.5">
              <img
                src={newProduct.image}
                alt="Selected product preview"
                className="h-12 w-12 rounded-lg object-cover border border-stone"
              />
              <span className="text-xs font-medium text-sage-deep">
                Image ready
              </span>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full min-h-[46px] flex justify-center items-center gap-2 py-2.5 px-5 rounded-full text-sm font-semibold text-surface bg-sage-deep hover:bg-sage-hover transition-colors disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Saving Product...</span>
            </>
          ) : (
            <>
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span>Create Product</span>
            </>
          )}
        </button>
      </form>
    </motion.div>
  );
};

export default CreateProductForm;
