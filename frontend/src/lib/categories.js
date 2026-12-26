export const STORE_CATEGORIES = [
  {
    slug: "all-products",
    name: "All Products",
    description: "Browse our full collection of small-batch botanical remedies.",
    imageUrl: "/categories/all-products.jpg",
    assignable: false,
  },
  {
    slug: "skincare",
    name: "Skincare",
    description: "Gentle plant-based balms, oils, and soothing daily care.",
    imageUrl: "/categories/skincare.jpg",
    assignable: true,
  },
  {
    slug: "immunity-detox",
    name: "Immunity & Detox",
    description: "Herbal tonics and daily blends crafted to support resilience.",
    imageUrl: "/categories/immunity-detox.jpg",
    assignable: true,
  },
  {
    slug: "childrens-wellbeing",
    name: "Children's Wellbeing",
    description: "Mild, comforting botanical formulations made for little ones.",
    imageUrl: "/categories/childrens-wellbeing.jpg",
    assignable: true,
  },
  {
    slug: "sleep-remedies",
    name: "Sleep Remedies",
    description: "Calming chamomile, lavender, and evening wind-down rituals.",
    imageUrl: "/categories/sleep-remedies.jpg",
    assignable: true,
  },
  {
    slug: "best-sellers",
    name: "Our Best Sellers",
    description: "Customer favourites loved across every season.",
    imageUrl: "/categories/best-sellers.jpg",
    assignable: true,
  },
  {
    slug: "gift-bundles",
    name: "Gift Bundles",
    description: "Thoughtfully wrapped wellbeing sets for someone special.",
    imageUrl: "/categories/gift-bundles.jpg",
    assignable: true,
  },
];

export const ASSIGNABLE_CATEGORIES = STORE_CATEGORIES.filter(
  (category) => category.assignable
);

export const getCategoryBySlug = (slug) =>
  STORE_CATEGORIES.find((category) => category.slug === slug);

export const formatGBP = (amount) => {
  const numeric = Number(amount);
  const safeValue = Number.isFinite(numeric) ? numeric : 0;
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(safeValue);
};
