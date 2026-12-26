import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Package, Mail } from "lucide-react";
import toast from "react-hot-toast";
import axios from "../lib/axios";
import LoadingSpinner from "./LoadingSpinner";
import { useStoreSettingsStore } from "../stores/useStoreSettingsStore";
import { formatMoney } from "../lib/themes";

const ORDER_STATUSES = [
  { value: "paid", label: "Paid" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "refunded", label: "Refunded" },
];

const formatAddress = (address) => {
  if (!address) return "";
  return [
    address.line1,
    address.line2,
    address.city,
    address.state,
    address.postalCode,
    address.country,
  ]
    .filter(Boolean)
    .join(", ");
};

const OrdersTab = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const { settings } = useStoreSettingsStore();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axios.get("/orders");
        setOrders(res.data.orders || []);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load orders");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await axios.patch(`/orders/${orderId}/status`, {
        status: nextStatus,
      });
      setOrders((prev) =>
        prev.map((order) => (order._id === orderId ? res.data : order))
      );
      toast.success(`Order marked as ${nextStatus}`);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update order status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <LoadingSpinner fullScreen={false} />;

  if (orders.length === 0) {
    return (
      <div className="max-w-4xl mx-auto rounded-2xl border border-stone/80 bg-surface p-10 text-center shadow-card">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft text-sage-deep mb-3">
          <Package size={24} aria-hidden="true" />
        </span>
        <p className="font-serif text-2xl font-semibold text-bark">
          No customer orders yet
        </p>
        <p className="mt-1 text-sm text-bark-muted">
          Completed Stripe orders and shipping details will appear here
          automatically.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      className="max-w-5xl mx-auto space-y-4"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {orders.map((order) => {
        const shortRef = `#${String(order._id).slice(-8).toUpperCase()}`;
        const customerName =
          order.customerName ||
          order.shippingAddress?.name ||
          order.user?.name ||
          "Customer";
        const customerEmail = order.customerEmail || order.user?.email || "";
        const addressText = formatAddress(order.shippingAddress);
        const orderDate = new Date(order.createdAt).toLocaleDateString(
          "en-GB",
          {
            day: "numeric",
            month: "short",
            year: "numeric",
          }
        );

        return (
          <div
            key={order._id}
            className="rounded-2xl border border-stone/80 bg-surface p-5 sm:p-6 shadow-card space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone/60 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-serif text-2xl font-semibold text-bark">
                    Order {shortRef}
                  </span>
                  <span className="text-xs text-bark-subtle">{orderDate}</span>
                  {order.couponCode && (
                    <span className="rounded-full bg-sand-soft px-2.5 py-0.5 text-xs font-medium text-bark">
                      Coupon: {order.couponCode}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-bark-muted flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-medium text-bark">{customerName}</span>
                  {customerEmail && (
                    <a
                      href={`mailto:${customerEmail}`}
                      className="inline-flex items-center gap-1 text-sage-deep hover:underline"
                    >
                      <Mail size={13} aria-hidden="true" />
                      <span>{customerEmail}</span>
                    </a>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <p className="text-lg font-bold text-sage-deep">
                  {formatMoney(
                    order.totalAmount,
                    order.currency || settings.currency
                  )}
                </p>
                <label className="sr-only" htmlFor={`status-${order._id}`}>
                  Order status
                </label>
                <select
                  id={`status-${order._id}`}
                  value={order.status || "paid"}
                  disabled={updatingId === order._id}
                  onChange={(e) =>
                    handleStatusChange(order._id, e.target.value)
                  }
                  className="min-h-[40px] rounded-full border border-stone bg-linen px-3.5 py-1.5 text-xs font-semibold text-bark focus:border-sage-deep focus:outline-none"
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-bark-subtle mb-2">
                  Items Ordered
                </p>
                <ul className="space-y-1.5">
                  {(order.products || []).map((item, idx) => (
                    <li
                      key={`${order._id}-${idx}`}
                      className="flex items-center justify-between text-bark"
                    >
                      <span>
                        {item.quantity} × {item.name || "Product"}
                      </span>
                      <span className="text-bark-muted">
                        {formatMoney(
                          item.price * item.quantity,
                          order.currency || settings.currency
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-bark-subtle mb-2">
                  Delivery Address
                </p>
                {addressText ? (
                  <p className="flex items-start gap-2 text-bark-muted">
                    <MapPin
                      size={16}
                      className="text-sage-deep shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{addressText}</span>
                  </p>
                ) : (
                  <p className="text-bark-subtle italic">
                    No shipping address recorded for this order.
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </motion.div>
  );
};

export default OrdersTab;
