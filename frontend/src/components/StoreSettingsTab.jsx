import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Save,
  Upload,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Check,
  Loader,
} from "lucide-react";
import toast from "react-hot-toast";
import { useStoreSettingsStore } from "../stores/useStoreSettingsStore";
import { slugifyCategory } from "../lib/categories";
import {
  applyThemePreset,
  CURRENCY_OPTIONS,
  SHIPPING_COUNTRY_OPTIONS,
  THEME_PRESET_LIST,
} from "../lib/themes";

const readImageFile = (file, onLoaded) => {
  if (!file) return;
  if (file.size > 4 * 1024 * 1024) {
    toast.error("Please choose an image smaller than 4 MB");
    return;
  }
  const reader = new FileReader();
  reader.onloadend = () => onLoaded(reader.result);
  reader.readAsDataURL(file);
};

const StoreSettingsTab = () => {
  const { settings, saving, updateSettings } = useStoreSettingsStore();
  const [form, setForm] = useState(() => ({
    ...settings,
    policies: { ...(settings.policies || {}) },
    categories: (settings.categories || []).map((c) => ({ ...c })),
    shippingCountries: [...(settings.shippingCountries || ["GB"])],
  }));

  // Sync local draft whenever saved settings refresh from server
  useEffect(() => {
    setForm({
      ...settings,
      policies: { ...(settings.policies || {}) },
      categories: (settings.categories || []).map((c) => ({ ...c })),
      shippingCountries: [...(settings.shippingCountries || ["GB"])],
    });
  }, [settings]);

  // Revert live theme preview if the admin leaves the tab without saving
  useEffect(() => {
    return () => {
      applyThemePreset(useStoreSettingsStore.getState().settings.themePreset);
    };
  }, []);

  const handleThemeSelect = (presetKey) => {
    setForm((prev) => ({ ...prev, themePreset: presetKey }));
    applyThemePreset(presetKey);
  };

  const toggleCountry = (code) => {
    setForm((prev) => {
      const exists = prev.shippingCountries.includes(code);
      const next = exists
        ? prev.shippingCountries.filter((c) => c !== code)
        : [...prev.shippingCountries, code];
      return { ...prev, shippingCountries: next };
    });
  };

  const updateCategoryField = (index, field, value) => {
    setForm((prev) => {
      const next = prev.categories.map((cat, idx) => {
        if (idx !== index) return cat;
        if (field === "name" && cat._isNew) {
          return { ...cat, name: value, slug: slugifyCategory(value) };
        }
        return { ...cat, [field]: value };
      });
      return { ...prev, categories: next };
    });
  };

  const addCategory = () => {
    setForm((prev) => ({
      ...prev,
      categories: [
        ...prev.categories,
        {
          slug: "",
          name: "",
          description: "",
          imageUrl: "",
          _isNew: true,
        },
      ],
    }));
  };

  const removeCategory = (index) => {
    if (form.categories.length <= 1) {
      toast.error("Your shop needs at least one category");
      return;
    }
    setForm((prev) => ({
      ...prev,
      categories: prev.categories.filter((_, idx) => idx !== index),
    }));
  };

  const moveCategory = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= form.categories.length) return;
    setForm((prev) => {
      const next = [...prev.categories];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, categories: next };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.storeName.trim()) {
      toast.error("Please enter a store name");
      return;
    }
    if (form.shippingCountries.length === 0) {
      toast.error("Please select at least one shipping country");
      return;
    }

    const cleanCategories = form.categories.map((cat) => ({
      slug: slugifyCategory(cat.slug || cat.name),
      name: cat.name.trim(),
      description: (cat.description || "").trim(),
      imageUrl: cat.imageUrl || "",
    }));

    if (cleanCategories.some((c) => !c.name || !c.slug)) {
      toast.error("Every category needs a name and valid URL slug");
      return;
    }

    await updateSettings({
      storeName: form.storeName,
      tagline: form.tagline,
      logoUrl: form.logoUrl,
      themePreset: form.themePreset,
      heroBadge: form.heroBadge,
      heroTitle: form.heroTitle,
      heroSubtitle: form.heroSubtitle,
      heroPrimaryCta: form.heroPrimaryCta,
      heroSecondaryCta: form.heroSecondaryCta,
      heroSecondarySlug: form.heroSecondarySlug,
      allProductsImageUrl: form.allProductsImageUrl,
      allProductsDescription: form.allProductsDescription,
      currency: form.currency,
      shippingCountries: form.shippingCountries,
      rewardCouponEnabled: form.rewardCouponEnabled,
      rewardCouponThreshold: Number(form.rewardCouponThreshold),
      rewardCouponDiscount: Number(form.rewardCouponDiscount),
      contactEmail: form.contactEmail,
      footerText: form.footerText,
      policies: form.policies,
      categories: cleanCategories,
    });
  };

  const inputClass =
    "block w-full min-h-[44px] bg-linen border border-stone rounded-xl py-2.5 px-3.5 text-sm text-bark focus:bg-surface focus:outline-none focus:border-sage-deep";

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="max-w-4xl mx-auto space-y-8"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone/80 bg-surface p-5 shadow-card">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-bark">
            Customise Your Storefront
          </h2>
          <p className="text-sm text-bark-muted">
            Change your shop name, logo, colours, categories, currency, and
            policies without touching code.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 min-h-[44px] rounded-full bg-sage-deep hover:bg-sage-hover px-6 py-2.5 text-sm font-semibold text-surface transition-colors disabled:opacity-60"
        >
          {saving ? (
            <Loader size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <Save size={16} aria-hidden="true" />
          )}
          <span>{saving ? "Saving..." : "Save Changes"}</span>
        </button>
      </div>

      {/* 1. Brand Identity */}
      <section className="rounded-2xl border border-stone/80 bg-surface p-6 shadow-card space-y-4">
        <h3 className="font-serif text-2xl font-semibold text-bark">
          1. Brand Identity
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="store-name"
              className="block text-sm font-medium text-bark mb-1"
            >
              Shop Name
            </label>
            <input
              id="store-name"
              type="text"
              required
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="store-tagline"
              className="block text-sm font-medium text-bark mb-1"
            >
              Browser Tab Tagline
            </label>
            <input
              id="store-tagline"
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              placeholder="e.g. Handmade Soy Candles"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="contact-email"
              className="block text-sm font-medium text-bark mb-1"
            >
              Customer Contact Email
            </label>
            <input
              id="contact-email"
              type="email"
              value={form.contactEmail}
              onChange={(e) =>
                setForm({ ...form, contactEmail: e.target.value })
              }
              placeholder="hello@yourshop.co.uk"
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="footer-text"
              className="block text-sm font-medium text-bark mb-1"
            >
              Footer Line
            </label>
            <input
              id="footer-text"
              type="text"
              value={form.footerText}
              onChange={(e) => setForm({ ...form, footerText: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-4">
          {form.logoUrl && (
            <img
              src={form.logoUrl}
              alt="Shop logo preview"
              className="h-14 w-14 rounded-full object-cover border border-stone bg-oat"
            />
          )}
          <input
            type="file"
            id="store-logo-upload"
            accept="image/*"
            className="sr-only"
            onChange={(e) =>
              readImageFile(e.target.files?.[0], (dataUrl) =>
                setForm((prev) => ({ ...prev, logoUrl: dataUrl }))
              )
            }
          />
          <label
            htmlFor="store-logo-upload"
            className="cursor-pointer inline-flex items-center gap-2 min-h-[42px] bg-oat hover:bg-stone/70 py-2 px-4 border border-stone rounded-full text-sm font-medium text-bark transition-colors"
          >
            <Upload size={15} aria-hidden="true" />
            <span>{form.logoUrl ? "Change Logo" : "Upload Logo"}</span>
          </label>
          {form.logoUrl && (
            <button
              type="button"
              onClick={() => setForm({ ...form, logoUrl: "" })}
              className="text-xs font-medium text-terracotta hover:underline"
            >
              Remove logo (use default icon)
            </button>
          )}
        </div>
      </section>

      {/* 2. Colour Theme Presets */}
      <section className="rounded-2xl border border-stone/80 bg-surface p-6 shadow-card space-y-4">
        <div>
          <h3 className="font-serif text-2xl font-semibold text-bark">
            2. Colour Theme
          </h3>
          <p className="text-sm text-bark-muted">
            Click a palette to preview it live across the entire page.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {THEME_PRESET_LIST.map((preset) => {
            const selected = form.themePreset === preset.key;
            return (
              <button
                key={preset.key}
                type="button"
                onClick={() => handleThemeSelect(preset.key)}
                className={`text-left rounded-xl border p-4 transition-all ${
                  selected
                    ? "border-sage-deep ring-2 ring-sage-deep/30 bg-linen"
                    : "border-stone bg-surface hover:bg-linen/60"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-1.5">
                    {preset.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="h-6 w-6 rounded-full border border-black/10"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  {selected && (
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sage-deep text-surface">
                      <Check size={14} aria-hidden="true" />
                    </span>
                  )}
                </div>
                <p className="font-semibold text-sm text-bark">{preset.name}</p>
                <p className="mt-0.5 text-xs text-bark-muted">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Homepage Hero */}
      <section className="rounded-2xl border border-stone/80 bg-surface p-6 shadow-card space-y-4">
        <h3 className="font-serif text-2xl font-semibold text-bark">
          3. Homepage Hero Banner
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="hero-badge"
              className="block text-sm font-medium text-bark mb-1"
            >
              Small Top Badge
            </label>
            <input
              id="hero-badge"
              type="text"
              value={form.heroBadge}
              onChange={(e) => setForm({ ...form, heroBadge: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="hero-primary-cta"
              className="block text-sm font-medium text-bark mb-1"
            >
              Primary Button Label
            </label>
            <input
              id="hero-primary-cta"
              type="text"
              value={form.heroPrimaryCta}
              onChange={(e) =>
                setForm({ ...form, heroPrimaryCta: e.target.value })
              }
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="hero-title"
            className="block text-sm font-medium text-bark mb-1"
          >
            Main Headline
          </label>
          <input
            id="hero-title"
            type="text"
            value={form.heroTitle}
            onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="hero-subtitle"
            className="block text-sm font-medium text-bark mb-1"
          >
            Subtitle Description
          </label>
          <textarea
            id="hero-subtitle"
            rows="2"
            value={form.heroSubtitle}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            className="block w-full bg-linen border border-stone rounded-xl py-2.5 px-3.5 text-sm text-bark focus:bg-surface focus:outline-none focus:border-sage-deep"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="hero-secondary-cta"
              className="block text-sm font-medium text-bark mb-1"
            >
              Secondary Button Label (leave blank to hide)
            </label>
            <input
              id="hero-secondary-cta"
              type="text"
              value={form.heroSecondaryCta}
              onChange={(e) =>
                setForm({ ...form, heroSecondaryCta: e.target.value })
              }
              className={inputClass}
            />
          </div>

          <div>
            <label
              htmlFor="hero-secondary-slug"
              className="block text-sm font-medium text-bark mb-1"
            >
              Secondary Button Links To
            </label>
            <select
              id="hero-secondary-slug"
              value={form.heroSecondarySlug}
              onChange={(e) =>
                setForm({ ...form, heroSecondarySlug: e.target.value })
              }
              className={inputClass}
            >
              <option value="all-products">All Products</option>
              {form.categories
                .filter((c) => c.slug)
                .map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name || cat.slug}
                  </option>
                ))}
            </select>
          </div>
        </div>
      </section>

      {/* 4. Categories */}
      <section className="rounded-2xl border border-stone/80 bg-surface p-6 shadow-card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-bark">
              4. Shop Categories
            </h3>
            <p className="text-sm text-bark-muted">
              Rename, reorder, swap cover photos, or add brand-new categories.
            </p>
          </div>
          <button
            type="button"
            onClick={addCategory}
            className="inline-flex items-center gap-1.5 min-h-[40px] rounded-full border border-stone bg-linen hover:bg-oat px-4 py-2 text-sm font-medium text-bark transition-colors"
          >
            <Plus size={15} aria-hidden="true" />
            <span>Add Category</span>
          </button>
        </div>

        {/* Built-in All Products card settings */}
        <div className="rounded-xl border border-stone/70 bg-linen/70 p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-sage-deep">
            Built-in &ldquo;All Products&rdquo; Card
          </p>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            {form.allProductsImageUrl && (
              <img
                src={form.allProductsImageUrl}
                alt="All Products cover"
                className="h-16 w-20 rounded-lg object-cover border border-stone shrink-0"
              />
            )}
            <input
              type="text"
              aria-label="All Products description"
              value={form.allProductsDescription}
              onChange={(e) =>
                setForm({ ...form, allProductsDescription: e.target.value })
              }
              placeholder="Short description for All Products"
              className={inputClass}
            />
            <input
              type="file"
              id="all-products-img"
              accept="image/*"
              className="sr-only"
              onChange={(e) =>
                readImageFile(e.target.files?.[0], (dataUrl) =>
                  setForm((prev) => ({
                    ...prev,
                    allProductsImageUrl: dataUrl,
                  }))
                )
              }
            />
            <label
              htmlFor="all-products-img"
              className="cursor-pointer shrink-0 inline-flex items-center gap-1.5 min-h-[40px] bg-surface hover:bg-oat px-3.5 py-2 border border-stone rounded-full text-xs font-medium text-bark"
            >
              <Upload size={14} aria-hidden="true" />
              <span>Change Photo</span>
            </label>
          </div>
        </div>

        <div className="space-y-4">
          {form.categories.map((cat, index) => (
            <div
              key={`cat-${index}`}
              className="rounded-xl border border-stone/80 bg-linen/50 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-bark-subtle">
                  Category {index + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    aria-label="Move category up"
                    onClick={() => moveCategory(index, -1)}
                    className="h-8 w-8 inline-flex items-center justify-center rounded-full border border-stone bg-surface text-bark hover:bg-oat disabled:opacity-40"
                  >
                    <ArrowUp size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={index === form.categories.length - 1}
                    aria-label="Move category down"
                    onClick={() => moveCategory(index, 1)}
                    className="h-8 w-8 inline-flex items-center justify-center rounded-full border border-stone bg-surface text-bark hover:bg-oat disabled:opacity-40"
                  >
                    <ArrowDown size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove category ${cat.name || index + 1}`}
                    onClick={() => removeCategory(index)}
                    className="h-8 w-8 inline-flex items-center justify-center rounded-full text-terracotta hover:bg-terracotta-soft"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-bark mb-1">
                    Display Name
                  </label>
                  <input
                    type="text"
                    required
                    value={cat.name}
                    onChange={(e) =>
                      updateCategoryField(index, "name", e.target.value)
                    }
                    placeholder="e.g. Soy Candles"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-bark mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    required
                    value={cat.slug}
                    onChange={(e) =>
                      updateCategoryField(
                        index,
                        "slug",
                        slugifyCategory(e.target.value)
                      )
                    }
                    placeholder="e.g. soy-candles"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                {cat.imageUrl ? (
                  <img
                    src={cat.imageUrl}
                    alt={cat.name || "Category preview"}
                    className="h-14 w-20 rounded-lg object-cover border border-stone shrink-0"
                  />
                ) : (
                  <div className="h-14 w-20 rounded-lg border border-dashed border-stone bg-oat shrink-0 flex items-center justify-center text-[11px] text-bark-subtle">
                    No photo
                  </div>
                )}

                <input
                  type="text"
                  aria-label="Category description"
                  value={cat.description}
                  onChange={(e) =>
                    updateCategoryField(index, "description", e.target.value)
                  }
                  placeholder="Short description shown on the category card"
                  className={inputClass}
                />

                <input
                  type="file"
                  id={`cat-img-${index}`}
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) =>
                    readImageFile(e.target.files?.[0], (dataUrl) =>
                      updateCategoryField(index, "imageUrl", dataUrl)
                    )
                  }
                />
                <label
                  htmlFor={`cat-img-${index}`}
                  className="cursor-pointer shrink-0 inline-flex items-center gap-1.5 min-h-[40px] bg-surface hover:bg-oat px-3.5 py-2 border border-stone rounded-full text-xs font-medium text-bark"
                >
                  <Upload size={14} aria-hidden="true" />
                  <span>{cat.imageUrl ? "Change Photo" : "Upload Photo"}</span>
                </label>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Checkout, Shipping & Loyalty Rewards */}
      <section className="rounded-2xl border border-stone/80 bg-surface p-6 shadow-card space-y-5">
        <h3 className="font-serif text-2xl font-semibold text-bark">
          5. Checkout, Shipping &amp; Rewards
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="store-currency"
              className="block text-sm font-medium text-bark mb-1"
            >
              Store Currency
            </label>
            <select
              id="store-currency"
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className={inputClass}
            >
              {CURRENCY_OPTIONS.map((cur) => (
                <option key={cur.code} value={cur.code}>
                  {cur.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="coupon-threshold"
              className="block text-sm font-medium text-bark mb-1"
            >
              Reward Coupon Spend Threshold
            </label>
            <input
              id="coupon-threshold"
              type="number"
              min="0"
              step="1"
              disabled={!form.rewardCouponEnabled}
              value={form.rewardCouponThreshold}
              onChange={(e) =>
                setForm({ ...form, rewardCouponThreshold: e.target.value })
              }
              className={`${inputClass} disabled:opacity-50`}
            />
          </div>

          <div>
            <label
              htmlFor="coupon-discount"
              className="block text-sm font-medium text-bark mb-1"
            >
              Reward Discount (%)
            </label>
            <input
              id="coupon-discount"
              type="number"
              min="1"
              max="90"
              disabled={!form.rewardCouponEnabled}
              value={form.rewardCouponDiscount}
              onChange={(e) =>
                setForm({ ...form, rewardCouponDiscount: e.target.value })
              }
              className={`${inputClass} disabled:opacity-50`}
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={form.rewardCouponEnabled}
            onChange={(e) =>
              setForm({ ...form, rewardCouponEnabled: e.target.checked })
            }
            className="h-4 w-4 rounded border-stone accent-sage-deep"
          />
          <span className="text-sm text-bark">
            Automatically award a loyalty discount code after orders above the
            threshold
          </span>
        </label>

        <div>
          <p className="text-sm font-medium text-bark mb-2">
            Countries you ship to (collected in Stripe Checkout)
          </p>
          <div className="flex flex-wrap gap-2">
            {SHIPPING_COUNTRY_OPTIONS.map((country) => {
              const checked = form.shippingCountries.includes(country.code);
              return (
                <button
                  key={country.code}
                  type="button"
                  onClick={() => toggleCountry(country.code)}
                  className={`px-3.5 py-2 rounded-full text-xs font-medium border transition-colors ${
                    checked
                      ? "bg-sage-deep text-surface border-sage-deep"
                      : "bg-linen text-bark-muted border-stone hover:bg-oat"
                  }`}
                >
                  {country.label} ({country.code})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Shop Policies */}
      <section className="rounded-2xl border border-stone/80 bg-surface p-6 shadow-card space-y-4">
        <div>
          <h3 className="font-serif text-2xl font-semibold text-bark">
            6. Store Policies (/policies)
          </h3>
          <p className="text-sm text-bark-muted">
            Shown on your public Delivery, Returns, and Privacy page linked from
            the footer.
          </p>
        </div>

        <div>
          <label
            htmlFor="policy-delivery"
            className="block text-sm font-medium text-bark mb-1"
          >
            Delivery Information
          </label>
          <textarea
            id="policy-delivery"
            rows="3"
            value={form.policies?.delivery || ""}
            onChange={(e) =>
              setForm({
                ...form,
                policies: { ...form.policies, delivery: e.target.value },
              })
            }
            className="block w-full bg-linen border border-stone rounded-xl py-2.5 px-3.5 text-sm text-bark focus:bg-surface focus:outline-none focus:border-sage-deep"
          />
        </div>

        <div>
          <label
            htmlFor="policy-returns"
            className="block text-sm font-medium text-bark mb-1"
          >
            Returns &amp; Refunds
          </label>
          <textarea
            id="policy-returns"
            rows="3"
            value={form.policies?.returns || ""}
            onChange={(e) =>
              setForm({
                ...form,
                policies: { ...form.policies, returns: e.target.value },
              })
            }
            className="block w-full bg-linen border border-stone rounded-xl py-2.5 px-3.5 text-sm text-bark focus:bg-surface focus:outline-none focus:border-sage-deep"
          />
        </div>

        <div>
          <label
            htmlFor="policy-privacy"
            className="block text-sm font-medium text-bark mb-1"
          >
            Privacy Notice
          </label>
          <textarea
            id="policy-privacy"
            rows="3"
            value={form.policies?.privacy || ""}
            onChange={(e) =>
              setForm({
                ...form,
                policies: { ...form.policies, privacy: e.target.value },
              })
            }
            className="block w-full bg-linen border border-stone rounded-xl py-2.5 px-3.5 text-sm text-bark focus:bg-surface focus:outline-none focus:border-sage-deep"
          />
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 min-h-[46px] rounded-full bg-sage-deep hover:bg-sage-hover px-8 py-3 text-sm font-semibold text-surface transition-colors shadow-sm disabled:opacity-60"
        >
          {saving ? (
            <Loader size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <Save size={16} aria-hidden="true" />
          )}
          <span>{saving ? "Saving Settings..." : "Save All Settings"}</span>
        </button>
      </div>
    </motion.form>
  );
};

export default StoreSettingsTab;
