import { formatMoney } from "./themes";

export const DEFAULT_CATEGORIES = [
  {
    slug: "skincare",
    name: "Skincare",
    description: "Gentle plant-based balms, oils, and soothing daily care.",
    imageUrl: "/categories/skincare.jpg",
  },
  {
    slug: "immunity-detox",
    name: "Immunity & Detox",
    description: "Herbal tonics and daily blends crafted to support resilience.",
    imageUrl: "/categories/immunity-detox.jpg",
  },
  {
    slug: "childrens-wellbeing",
    name: "Children's Wellbeing",
    description: "Mild, comforting botanical formulations made for little ones.",
    imageUrl: "/categories/childrens-wellbeing.jpg",
  },
  {
    slug: "sleep-remedies",
    name: "Sleep Remedies",
    description: "Calming chamomile, lavender, and evening wind-down rituals.",
    imageUrl: "/categories/sleep-remedies.jpg",
  },
  {
    slug: "best-sellers",
    name: "Our Best Sellers",
    description: "Customer favourites loved across every season.",
    imageUrl: "/categories/best-sellers.jpg",
  },
  {
    slug: "gift-bundles",
    name: "Gift Bundles",
    description: "Thoughtfully wrapped wellbeing sets for someone special.",
    imageUrl: "/categories/gift-bundles.jpg",
  },
];

export const DEFAULT_STORE_SETTINGS = {
  storeName: "Little Sprouts & Co",
  tagline: "Natural Health & Wellbeing",
  logoUrl: "",
  themePreset: "botanical",
  heroBadge: "Botanical Apothecary",
  heroTitle: "Gentle Remedies Rooted in Nature",
  heroSubtitle:
    "Discover small-batch skincare, immunity blends, soothing sleep rituals, and family-friendly wellbeing essentials crafted with calm, honest botanicals.",
  heroPrimaryCta: "Shop All Remedies",
  heroSecondaryCta: "Explore Gift Bundles",
  heroSecondarySlug: "gift-bundles",
  allProductsImageUrl: "/categories/all-products.jpg",
  allProductsDescription:
    "Browse our full collection of small-batch botanical remedies.",
  currency: "gbp",
  shippingCountries: ["GB"],
  rewardCouponEnabled: true,
  rewardCouponThreshold: 200,
  rewardCouponDiscount: 10,
  contactEmail: "",
  footerText: "Natural health & botanical wellbeing · Crafted in the UK",
  policies: {
    delivery:
      "Orders are carefully packed in recyclable materials and dispatched within 1–2 working days. Standard UK delivery typically arrives within 3–5 working days.",
    returns:
      "If something arrives damaged or you are not completely happy with an unopened item, please contact us within 30 days of delivery and we will arrange a replacement or refund.",
    privacy:
      "We only collect the details needed to process your order, arrange delivery, and manage your customer account. Card payments are handled securely by Stripe and we never store your card details.",
  },
  categories: DEFAULT_CATEGORIES,
};

export const buildHomeCategories = (settings) => {
  const active = settings || DEFAULT_STORE_SETTINGS;
  const customCategories = Array.isArray(active.categories)
    ? active.categories
    : DEFAULT_CATEGORIES;

  return [
    {
      slug: "all-products",
      name: "All Products",
      description:
        active.allProductsDescription ||
        DEFAULT_STORE_SETTINGS.allProductsDescription,
      imageUrl:
        active.allProductsImageUrl ||
        DEFAULT_STORE_SETTINGS.allProductsImageUrl,
    },
    ...customCategories,
  ];
};

export const findCategoryBySlug = (settings, slug) => {
  if (slug === "all-products") {
    return {
      slug: "all-products",
      name: "All Products",
      description:
        settings?.allProductsDescription ||
        DEFAULT_STORE_SETTINGS.allProductsDescription,
      imageUrl:
        settings?.allProductsImageUrl ||
        DEFAULT_STORE_SETTINGS.allProductsImageUrl,
    };
  }

  const list = settings?.categories || DEFAULT_CATEGORIES;
  return list.find((category) => category.slug === slug);
};

export const slugifyCategory = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);

export const formatGBP = (amount) => formatMoney(amount, "gbp");
