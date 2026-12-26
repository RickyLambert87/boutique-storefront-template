import { XCircle, ArrowLeft, ShoppingBag } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const PurchaseCancelPage = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-md w-full bg-surface border border-stone/80 rounded-2xl shadow-soft overflow-hidden p-7 sm:p-8"
      >
        <div className="flex justify-center">
          <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-terracotta-soft text-terracotta mb-4">
            <XCircle className="w-9 h-9" aria-hidden="true" />
          </span>
        </div>

        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-center text-bark mb-2">
          Checkout Cancelled
        </h1>

        <p className="text-sm text-bark-muted text-center mb-6">
          No payment has been taken and your items are still waiting safely in
          your basket.
        </p>

        <div className="space-y-3">
          <Link
            to="/cart"
            className="w-full min-h-[46px] bg-sage-deep hover:bg-sage-hover text-surface text-sm font-semibold py-2.5 px-5 rounded-full transition-colors flex items-center justify-center gap-2"
          >
            <ShoppingBag size={16} aria-hidden="true" />
            <span>Return to Basket</span>
          </Link>

          <Link
            to="/"
            className="w-full min-h-[46px] border border-stone bg-linen hover:bg-oat text-bark text-sm font-semibold py-2.5 px-5 rounded-full transition-colors flex items-center justify-center gap-2"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Shop</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default PurchaseCancelPage;
