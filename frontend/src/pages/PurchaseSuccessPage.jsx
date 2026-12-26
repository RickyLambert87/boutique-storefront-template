import { ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useCartStore } from "../stores/useCartStore";
import { useStoreSettingsStore } from "../stores/useStoreSettingsStore";
import axios from "../lib/axios";
import LoadingSpinner from "../components/LoadingSpinner";
import { formatMoney } from "../lib/themes";

const PurchaseSuccessPage = () => {
  const [isProcessing, setIsProcessing] = useState(true);
  const [orderDetails, setOrderDetails] = useState(null);
  const [error, setError] = useState(null);
  const { clearCart } = useCartStore();
  const { settings } = useStoreSettingsStore();
  const hasSubmittedRef = useRef(false);

  useEffect(() => {
    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;

    const handleCheckoutSuccess = async (sessionId) => {
      try {
        const res = await axios.post("/payments/checkout-success", {
          sessionId,
        });
        setOrderDetails({
          orderId: res.data.orderId,
          totalAmount: res.data.totalAmount,
          currency: res.data.currency,
        });
        clearCart({ syncServer: false });
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "We could not confirm your order right now. Please contact support if payment left your account."
        );
      } finally {
        setIsProcessing(false);
      }
    };

    const sessionId = new URLSearchParams(window.location.search).get(
      "session_id"
    );

    if (sessionId) {
      handleCheckoutSuccess(sessionId);
    } else {
      setIsProcessing(false);
      setError("No checkout session ID was found in the URL.");
    }
  }, [clearCart]);

  if (isProcessing) {
    return (
      <div className="py-20 text-center">
        <LoadingSpinner fullScreen={false} />
        <p className="mt-2 text-sm text-bark-muted">Confirming your order...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-surface border border-stone/80 rounded-2xl shadow-card p-8 text-center">
          <AlertCircle
            className="mx-auto text-terracotta w-14 h-14 mb-4"
            aria-hidden="true"
          />
          <h1 className="font-serif text-3xl font-semibold text-bark mb-2">
            Order Confirmation Issue
          </h1>
          <p className="text-sm text-bark-muted mb-6">{error}</p>
          <Link
            to="/cart"
            className="inline-flex w-full min-h-[46px] items-center justify-center rounded-full bg-sage-deep hover:bg-sage-hover text-surface text-sm font-semibold transition-colors"
          >
            Return to Basket
          </Link>
        </div>
      </div>
    );
  }

  const shortOrderRef = orderDetails?.orderId
    ? `#${String(orderDetails.orderId).slice(-8).toUpperCase()}`
    : "Confirmed";

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-surface border border-stone/80 rounded-2xl shadow-soft overflow-hidden p-7 sm:p-8">
        <div className="flex justify-center">
          <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-sage-soft text-sage-deep mb-4">
            <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
          </span>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-center text-bark mb-2">
          Thank You for Your Order
        </h1>

        <p className="text-sm text-bark-muted text-center mb-6">
          Your payment has been received and we are preparing your{" "}
          {settings.storeName} order with care.
        </p>

        <div className="bg-linen border border-stone/70 rounded-xl p-4 mb-6 space-y-2.5 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-bark-muted">Order reference</span>
            <span className="font-semibold text-bark">{shortOrderRef}</span>
          </div>
          {typeof orderDetails?.totalAmount === "number" && (
            <div className="flex items-center justify-between">
              <span className="text-bark-muted">Total paid</span>
              <span className="font-semibold text-sage-deep">
                {formatMoney(
                  orderDetails.totalAmount,
                  orderDetails.currency || settings.currency
                )}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="text-bark-muted">Estimated delivery</span>
            <span className="font-semibold text-bark">3–5 working days</span>
          </div>
        </div>

        <Link
          to="/category/all-products"
          className="w-full min-h-[46px] bg-sage-deep hover:bg-sage-hover text-surface text-sm font-semibold py-2.5 px-5 rounded-full transition-colors flex items-center justify-center gap-2"
        >
          <span>Continue Shopping</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
};

export default PurchaseSuccessPage;
