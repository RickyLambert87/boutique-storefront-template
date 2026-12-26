import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Users, Package, ShoppingBag, Coins } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import axios from "../lib/axios";
import LoadingSpinner from "./LoadingSpinner";
import { useStoreSettingsStore } from "../stores/useStoreSettingsStore";
import { formatMoney, getCurrencyMeta, THEME_PRESETS } from "../lib/themes";

const AnalyticsTab = () => {
  const [analyticsData, setAnalyticsData] = useState({
    users: 0,
    products: 0,
    totalSales: 0,
    totalRevenue: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dailySalesData, setDailySalesData] = useState([]);

  const { settings } = useStoreSettingsStore();
  const currencyMeta = getCurrencyMeta(settings.currency);
  const activeTheme =
    THEME_PRESETS[settings.themePreset] || THEME_PRESETS.botanical;

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        const response = await axios.get("/analytics");
        setAnalyticsData(response.data.analyticsData);
        setDailySalesData(response.data.dailySalesData || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load analytics right now"
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalyticsData();
  }, []);

  if (isLoading) {
    return <LoadingSpinner fullScreen={false} />;
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto rounded-2xl border border-terracotta/30 bg-terracotta-soft p-6 text-center text-sm text-terracotta">
        {error}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <AnalyticsCard
          title="Total Customers"
          value={analyticsData.users.toLocaleString("en-GB")}
          icon={Users}
        />
        <AnalyticsCard
          title="Total Products"
          value={analyticsData.products.toLocaleString("en-GB")}
          icon={Package}
        />
        <AnalyticsCard
          title="Total Orders"
          value={analyticsData.totalSales.toLocaleString("en-GB")}
          icon={ShoppingBag}
        />
        <AnalyticsCard
          title="Total Revenue"
          value={formatMoney(analyticsData.totalRevenue, settings.currency)}
          icon={Coins}
        />
      </div>

      <motion.div
        className="bg-surface border border-stone/80 rounded-2xl p-6 shadow-card"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h3 className="font-serif text-2xl font-semibold text-bark mb-4">
          Last 7 Days — Orders &amp; Revenue ({currencyMeta.symbol})
        </h3>
        <ResponsiveContainer width="100%" height={360}>
          <LineChart data={dailySalesData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#d3d1c4" />
            <XAxis dataKey="date" stroke="#5c4e43" fontSize={12} />
            <YAxis
              yAxisId="left"
              stroke={activeTheme.chartPrimary}
              fontSize={12}
              allowDecimals={false}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              stroke={activeTheme.chartSecondary}
              fontSize={12}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgb(var(--color-surface))",
                borderColor: "rgb(var(--color-stone))",
                borderRadius: "12px",
                color: "rgb(var(--color-bark))",
              }}
            />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="sales"
              stroke={activeTheme.chartPrimary}
              strokeWidth={2.5}
              activeDot={{ r: 6 }}
              name="Orders"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="revenue"
              stroke={activeTheme.chartSecondary}
              strokeWidth={2.5}
              activeDot={{ r: 6 }}
              name={`Revenue (${currencyMeta.symbol})`}
            />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
};

export default AnalyticsTab;

const AnalyticsCard = ({ title, value, icon: Icon }) => (
  <motion.div
    className="bg-surface border border-stone/80 rounded-2xl p-5 shadow-card overflow-hidden relative"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
  >
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-bark-muted text-xs font-semibold uppercase tracking-wider">
          {title}
        </p>
        <h3 className="mt-2 font-serif text-bark text-3xl font-bold">
          {value}
        </h3>
      </div>
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sage-soft text-sage-deep">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
    </div>
  </motion.div>
);
