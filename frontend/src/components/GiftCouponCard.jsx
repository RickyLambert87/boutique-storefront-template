import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Tag } from "lucide-react";
import { useCartStore } from "../stores/useCartStore";

const GiftCouponCard = () => {
  const [userInputCode, setUserInputCode] = useState("");
  const { coupon, isCouponApplied, applyCoupon, getMyCoupon, removeCoupon } =
    useCartStore();

  useEffect(() => {
    getMyCoupon();
  }, [getMyCoupon]);

  useEffect(() => {
    if (coupon?.code) {
      setUserInputCode(coupon.code);
    }
  }, [coupon]);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!userInputCode.trim()) return;
    applyCoupon(userInputCode.trim());
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
    setUserInputCode(coupon?.code || "");
  };

  return (
    <motion.div
      className="space-y-4 rounded-2xl border border-stone/80 bg-surface p-5 shadow-card sm:p-6"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
    >
      <form onSubmit={handleApplyCoupon} className="space-y-3">
        <label
          htmlFor="voucher"
          className="block text-sm font-medium text-bark"
        >
          Have a voucher or gift code?
        </label>
        <input
          type="text"
          id="voucher"
          className="block w-full min-h-[44px] rounded-xl border border-stone bg-linen px-3.5 py-2.5 text-sm text-bark placeholder-bark-subtle focus:border-sage-deep focus:bg-surface focus:outline-none"
          placeholder="Enter code here"
          value={userInputCode}
          onChange={(e) => setUserInputCode(e.target.value)}
        />

        <button
          type="submit"
          className="flex w-full min-h-[44px] items-center justify-center rounded-full bg-espresso px-5 py-2.5 text-sm font-medium text-surface hover:bg-bark transition-colors"
        >
          Apply Code
        </button>
      </form>

      {isCouponApplied && coupon && (
        <div className="rounded-xl border border-sage/40 bg-sage-soft p-3.5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-sage-deep">
            <Tag size={15} aria-hidden="true" />
            <span>
              Applied: {coupon.code} ({coupon.discountPercentage}% off)
            </span>
          </div>

          <button
            type="button"
            onClick={handleRemoveCoupon}
            className="w-full min-h-[40px] rounded-full border border-terracotta/40 bg-surface px-4 py-1.5 text-xs font-semibold text-terracotta hover:bg-terracotta-soft transition-colors"
          >
            Remove Coupon
          </button>
        </div>
      )}

      {!isCouponApplied && coupon && (
        <div className="rounded-xl border border-sand bg-sand-soft/70 p-3.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-bark-muted">
            Your Available Reward
          </p>
          <p className="mt-1 text-sm font-medium text-bark">
            {coupon.code} — {coupon.discountPercentage}% off your next order
          </p>
        </div>
      )}
    </motion.div>
  );
};

export default GiftCouponCard;
