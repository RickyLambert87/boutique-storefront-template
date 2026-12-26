import mongoose from "mongoose";
import {
  ALLOWED_CURRENCIES,
  DEFAULT_STORE_SETTINGS,
  THEME_PRESET_KEYS,
} from "../lib/defaultSettings.js";

const categoryItemSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9-]+$/, "Category slug may only contain letters, numbers, and hyphens"],
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 240,
    },
    imageUrl: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { _id: false }
);

const storeSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: "main",
    },
    storeName: {
      type: String,
      trim: true,
      default: DEFAULT_STORE_SETTINGS.storeName,
      maxlength: 80,
    },
    tagline: {
      type: String,
      trim: true,
      default: DEFAULT_STORE_SETTINGS.tagline,
      maxlength: 120,
    },
    logoUrl: {
      type: String,
      trim: true,
      default: "",
    },
    themePreset: {
      type: String,
      enum: THEME_PRESET_KEYS,
      default: DEFAULT_STORE_SETTINGS.themePreset,
    },
    heroBadge: {
      type: String,
      trim: true,
      default: DEFAULT_STORE_SETTINGS.heroBadge,
      maxlength: 60,
    },
    heroTitle: {
      type: String,
      trim: true,
      default: DEFAULT_STORE_SETTINGS.heroTitle,
      maxlength: 140,
    },
    heroSubtitle: {
      type: String,
      trim: true,
      default: DEFAULT_STORE_SETTINGS.heroSubtitle,
      maxlength: 360,
    },
    heroPrimaryCta: {
      type: String,
      trim: true,
      default: DEFAULT_STORE_SETTINGS.heroPrimaryCta,
      maxlength: 50,
    },
    heroSecondaryCta: {
      type: String,
      trim: true,
      default: DEFAULT_STORE_SETTINGS.heroSecondaryCta,
      maxlength: 50,
    },
    heroSecondarySlug: {
      type: String,
      trim: true,
      lowercase: true,
      default: DEFAULT_STORE_SETTINGS.heroSecondarySlug,
    },
    allProductsImageUrl: {
      type: String,
      trim: true,
      default: DEFAULT_STORE_SETTINGS.allProductsImageUrl,
    },
    allProductsDescription: {
      type: String,
      trim: true,
      default: DEFAULT_STORE_SETTINGS.allProductsDescription,
      maxlength: 240,
    },
    currency: {
      type: String,
      enum: ALLOWED_CURRENCIES,
      default: DEFAULT_STORE_SETTINGS.currency,
    },
    shippingCountries: {
      type: [String],
      default: DEFAULT_STORE_SETTINGS.shippingCountries,
    },
    rewardCouponEnabled: {
      type: Boolean,
      default: DEFAULT_STORE_SETTINGS.rewardCouponEnabled,
    },
    rewardCouponThreshold: {
      type: Number,
      min: 0,
      default: DEFAULT_STORE_SETTINGS.rewardCouponThreshold,
    },
    rewardCouponDiscount: {
      type: Number,
      min: 1,
      max: 90,
      default: DEFAULT_STORE_SETTINGS.rewardCouponDiscount,
    },
    contactEmail: {
      type: String,
      trim: true,
      default: "",
      maxlength: 120,
    },
    footerText: {
      type: String,
      trim: true,
      default: DEFAULT_STORE_SETTINGS.footerText,
      maxlength: 180,
    },
    policies: {
      delivery: {
        type: String,
        trim: true,
        default: DEFAULT_STORE_SETTINGS.policies.delivery,
        maxlength: 3000,
      },
      returns: {
        type: String,
        trim: true,
        default: DEFAULT_STORE_SETTINGS.policies.returns,
        maxlength: 3000,
      },
      privacy: {
        type: String,
        trim: true,
        default: DEFAULT_STORE_SETTINGS.policies.privacy,
        maxlength: 3000,
      },
    },
    categories: {
      type: [categoryItemSchema],
      default: () => DEFAULT_STORE_SETTINGS.categories,
    },
  },
  { timestamps: true }
);

const StoreSettings = mongoose.model("StoreSettings", storeSettingsSchema);

export default StoreSettings;
