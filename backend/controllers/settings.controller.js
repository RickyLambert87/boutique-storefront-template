import cloudinary, { isCloudinaryConfigured } from "../lib/cloudinary.js";
import {
  ALLOWED_CURRENCIES,
  DEFAULT_STORE_SETTINGS,
  THEME_PRESET_KEYS,
} from "../lib/defaultSettings.js";
import StoreSettings from "../models/storeSettings.model.js";

const ALLOWED_SHIPPING_COUNTRIES = new Set([
  "GB",
  "IE",
  "US",
  "CA",
  "AU",
  "NZ",
  "FR",
  "DE",
  "ES",
  "IT",
  "NL",
  "BE",
  "SE",
  "DK",
  "NO",
  "CH",
]);

const slugify = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);

const uploadImageIfDataUri = async (imageValue, folder) => {
  if (typeof imageValue !== "string") return "";
  const trimmed = imageValue.trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("data:image/")) {
    if (!isCloudinaryConfigured()) {
      const err = new Error(
        "Image uploads require Cloudinary environment variables (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)"
      );
      err.statusCode = 503;
      throw err;
    }
    const uploaded = await cloudinary.uploader.upload(trimmed, { folder });
    return uploaded.secure_url;
  }

  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("/")) {
    return trimmed;
  }

  const err = new Error("Invalid image format");
  err.statusCode = 400;
  throw err;
};

export const getOrCreateStoreSettings = async () => {
  let settings = await StoreSettings.findOne({ key: "main" });
  if (!settings) {
    settings = await StoreSettings.create(DEFAULT_STORE_SETTINGS);
  }
  return settings;
};

export const getStoreSettings = async (req, res) => {
  try {
    const settings = await getOrCreateStoreSettings();
    return res.json(settings);
  } catch (error) {
    console.error("Error in getStoreSettings controller:", error.message);
    return res.status(500).json({ message: "Failed to load store settings" });
  }
};

export const updateStoreSettings = async (req, res) => {
  try {
    const settings = await getOrCreateStoreSettings();
    const body = req.body || {};

    const trimString = (val, fallback = "") =>
      typeof val === "string" ? val.trim() : fallback;

    if (typeof body.storeName === "string") {
      const storeName = body.storeName.trim();
      if (!storeName) {
        return res.status(400).json({ message: "Store name cannot be empty" });
      }
      settings.storeName = storeName;
    }

    if (typeof body.tagline === "string") {
      settings.tagline = body.tagline.trim();
    }

    if (typeof body.logoUrl === "string") {
      settings.logoUrl = await uploadImageIfDataUri(
        body.logoUrl,
        "store-branding"
      );
    }

    if (typeof body.themePreset === "string") {
      if (!THEME_PRESET_KEYS.includes(body.themePreset)) {
        return res.status(400).json({ message: "Invalid theme preset" });
      }
      settings.themePreset = body.themePreset;
    }

    if (typeof body.heroBadge === "string") {
      settings.heroBadge = body.heroBadge.trim();
    }
    if (typeof body.heroTitle === "string") {
      settings.heroTitle = body.heroTitle.trim();
    }
    if (typeof body.heroSubtitle === "string") {
      settings.heroSubtitle = body.heroSubtitle.trim();
    }
    if (typeof body.heroPrimaryCta === "string") {
      settings.heroPrimaryCta = body.heroPrimaryCta.trim();
    }
    if (typeof body.heroSecondaryCta === "string") {
      settings.heroSecondaryCta = body.heroSecondaryCta.trim();
    }
    if (typeof body.heroSecondarySlug === "string") {
      settings.heroSecondarySlug = slugify(body.heroSecondarySlug);
    }
    if (typeof body.allProductsImageUrl === "string") {
      settings.allProductsImageUrl = await uploadImageIfDataUri(
        body.allProductsImageUrl,
        "store-categories"
      );
    }
    if (typeof body.allProductsDescription === "string") {
      settings.allProductsDescription = body.allProductsDescription.trim();
    }

    if (typeof body.currency === "string") {
      const normalized = body.currency.trim().toLowerCase();
      if (!ALLOWED_CURRENCIES.includes(normalized)) {
        return res
          .status(400)
          .json({ message: "Currency must be GBP, EUR, or USD" });
      }
      settings.currency = normalized;
    }

    if (Array.isArray(body.shippingCountries)) {
      const validCountries = Array.from(
        new Set(
          body.shippingCountries
            .map((code) => String(code).trim().toUpperCase())
            .filter((code) => ALLOWED_SHIPPING_COUNTRIES.has(code))
        )
      );
      if (validCountries.length === 0) {
        return res.status(400).json({
          message: "Please select at least one shipping country",
        });
      }
      settings.shippingCountries = validCountries;
    }

    if (typeof body.rewardCouponEnabled === "boolean") {
      settings.rewardCouponEnabled = body.rewardCouponEnabled;
    }

    if (body.rewardCouponThreshold !== undefined) {
      const threshold = Number(body.rewardCouponThreshold);
      if (!Number.isFinite(threshold) || threshold < 0) {
        return res.status(400).json({
          message: "Reward coupon threshold must be a valid non-negative number",
        });
      }
      settings.rewardCouponThreshold = Math.round(threshold * 100) / 100;
    }

    if (body.rewardCouponDiscount !== undefined) {
      const discount = Number(body.rewardCouponDiscount);
      if (!Number.isFinite(discount) || discount < 1 || discount > 90) {
        return res.status(400).json({
          message: "Reward coupon discount must be between 1% and 90%",
        });
      }
      settings.rewardCouponDiscount = Math.round(discount);
    }

    if (typeof body.contactEmail === "string") {
      const email = body.contactEmail.trim();
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res
          .status(400)
          .json({ message: "Please provide a valid contact email address" });
      }
      settings.contactEmail = email;
    }

    if (typeof body.footerText === "string") {
      settings.footerText = body.footerText.trim();
    }

    if (body.policies && typeof body.policies === "object") {
      settings.policies = {
        delivery: trimString(
          body.policies.delivery,
          settings.policies?.delivery || ""
        ),
        returns: trimString(
          body.policies.returns,
          settings.policies?.returns || ""
        ),
        privacy: trimString(
          body.policies.privacy,
          settings.policies?.privacy || ""
        ),
      };
    }

    if (Array.isArray(body.categories)) {
      if (body.categories.length === 0 || body.categories.length > 20) {
        return res.status(400).json({
          message: "Please include between 1 and 20 categories",
        });
      }

      const seenSlugs = new Set(["all-products"]);
      const nextCategories = [];

      for (const rawCat of body.categories) {
        const name = trimString(rawCat?.name);
        if (!name) {
          return res
            .status(400)
            .json({ message: "Every category must have a name" });
        }

        const slug = slugify(rawCat?.slug || name);
        if (!slug) {
          return res.status(400).json({
            message: `Could not create a valid URL slug for category "${name}"`,
          });
        }
        if (seenSlugs.has(slug)) {
          return res.status(400).json({
            message: `Duplicate or reserved category slug: "${slug}"`,
          });
        }
        seenSlugs.add(slug);

        const imageUrl = await uploadImageIfDataUri(
          rawCat?.imageUrl || "",
          "store-categories"
        );

        nextCategories.push({
          slug,
          name,
          description: trimString(rawCat?.description),
          imageUrl,
        });
      }

      settings.categories = nextCategories;
    }

    const saved = await settings.save();
    return res.json(saved);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    if (error.name === "ValidationError") {
      const firstError = Object.values(error.errors)[0]?.message;
      return res
        .status(400)
        .json({ message: firstError || "Invalid store settings" });
    }
    console.error("Error in updateStoreSettings controller:", error.message);
    return res.status(500).json({ message: "Failed to save store settings" });
  }
};
