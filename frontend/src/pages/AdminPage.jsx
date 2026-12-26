import {
  BarChart3,
  ClipboardList,
  PlusCircle,
  ShoppingBasket,
  SlidersHorizontal,
} from "lucide-react";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import AnalyticsTab from "../components/AnalyticsTab";
import CreateProductForm from "../components/CreateProductForm";
import OrdersTab from "../components/OrdersTab";
import ProductsList from "../components/ProductsList";
import StoreSettingsTab from "../components/StoreSettingsTab";
import { useProductStore } from "../stores/useProductStore";
import { useStoreSettingsStore } from "../stores/useStoreSettingsStore";

const tabs = [
  { id: "create", label: "Create Product", icon: PlusCircle },
  { id: "products", label: "Products", icon: ShoppingBasket },
  { id: "orders", label: "Orders", icon: ClipboardList },
  { id: "settings", label: "Store Settings", icon: SlidersHorizontal },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
];

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState("create");
  const { fetchAllProducts } = useProductStore();
  const { settings } = useStoreSettingsStore();

  useEffect(() => {
    fetchAllProducts();
  }, [fetchAllProducts]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        className="text-center mb-8"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage-deep">
          {settings.storeName} · Store Management
        </p>
        <h1 className="mt-1 font-serif text-4xl sm:text-5xl font-semibold text-bark">
          Admin Dashboard
        </h1>
      </motion.div>

      <div
        role="tablist"
        aria-label="Admin sections"
        className="flex flex-wrap justify-center gap-2.5 mb-8"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 min-h-[44px] px-4 sm:px-5 py-2.5 rounded-full text-sm font-medium transition-colors ${
                isActive
                  ? "bg-sage-deep text-surface shadow-sm"
                  : "bg-surface border border-stone text-bark-muted hover:bg-oat hover:text-bark"
              }`}
            >
              <tab.icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "create" && <CreateProductForm />}
      {activeTab === "products" && <ProductsList />}
      {activeTab === "orders" && <OrdersTab />}
      {activeTab === "settings" && <StoreSettingsTab />}
      {activeTab === "analytics" && <AnalyticsTab />}
    </div>
  );
};

export default AdminPage;
