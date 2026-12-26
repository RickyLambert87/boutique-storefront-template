import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { MoveRight, Loader } from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import toast from "react-hot-toast";
import { useCartStore } from "../stores/useCartStore";
import { useStoreSettingsStore } from "../stores/useStoreSettingsStore";
import axios from "../lib/axios";
import { formatMoney } from "../lib/themes";

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

const OrderSummary = () => {
  const { total, subtotal, coupon, isCouponApplied, cart } = useCartStore();
  const { settings } = useStoreSettingsStore();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const savings = Math.max(0, subtotal - total);

  const handlePayment = async () => {
    setIsCheckingOut(true);
    try {
      const res = await axios.post("/payments/create-checkout-session", {
        products: cart.map((item) => ({
          _id: item._id,
          quantity: item.quantity,
        })),
        couponCode: isCouponApplied && coupon ? coupon.code : null,
      });

      const session = res.data;

      if (session.url) {
        window.location.assign(session.url);
        return;
      }

      if (!stripePromise) {
        toast.error(
          "Stripe checkout is not configured yet (missing VITE_STRIPE_PUBLISHABLE_KEY)"
        );
        setIsCheckingOut(false);
        return;
      }

      const stripe = await stripePromise;
      const result = await stripe.redirectToCheckout({
        sessionId: session.id,
      });

      if (result.error) {
        toast.error(result.error.message || "Unable to redirect to checkout");
        setIsCheckingOut(false);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Checkout is unavailable right now. Please check your Stripe settings."
      );
      setIsCheckingOut(false);
    }
  };

  return (
    <motion.div
      className="space-y-5 rounded-2xl border border-stone/80 bg-surface p-5 shadow-card sm:p-6"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="font-serif text-2xl font-semibold text-bark">
        Order Summary
      </h2>

      <div className="space-y-3 text-sm">
        <dl className="flex items-center justify-between gap-4">
          <dt className="text-bark-muted">Subtotal</dt>
          <dd className="font-medium text-bark">
            {formatMoney(subtotal, settings.currency)}
          </dd>
        </dl>

        {savings > 0 && (
          <dl className="flex items-center justify-between gap-4">
            <dt className="text-bark-muted">Savings</dt>
            <dd className="font-medium text-sage-deep">
              -{formatMoney(savings, settings.currency)}
            </dd>
          </dl>
        )}

        {coupon && isCouponApplied && (
          <dl className="flex items-center justify-between gap-4">
            <dt className="text-bark-muted">Coupon ({coupon.code})</dt>
            <dd className="font-medium text-sage-deep">
              -{coupon.discountPercentage}%
            </dd>
          </dl>
        )}

        <dl className="flex items-center justify-between gap-4 border-t border-stone/80 pt-3 text-base">
          <dt className="font-bold text-bark">Total</dt>
          <dd className="font-bold text-sage-deep">
            {formatMoney(total, settings.currency)}
          </dd>
        </dl>
      </div>

      <button
        type="button"
        disabled={isCheckingOut || cart.length === 0}
        onClick={handlePayment}
        className="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-full bg-sage-deep px-5 py-3 text-sm font-semibold text-surface hover:bg-sage-hover transition-colors disabled:opacity-60"
      >
        {isCheckingOut ? (
          <>
            <Loader className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Redirecting to Stripe...</span>
          </>
        ) : (
          <span>Proceed to Checkout</span>
        )}
      </button>

      <div className="flex items-center justify-center gap-2 text-sm">
        <span className="text-bark-subtle">or</span>
        <Link
          to="/category/all-products"
          className="inline-flex items-center gap-1.5 font-medium text-sage-deep underline underline-offset-4 hover:text-sage-hover"
        >
          <span>Continue Shopping</span>
          <MoveRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </motion.div>
  );
};

export default OrderSummary;
