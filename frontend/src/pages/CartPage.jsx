import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useCartStore } from "../stores/useCartStore";
import CartItem from "../components/CartItem";
import PeopleAlsoBought from "../components/PeopleAlsoBought";
import OrderSummary from "../components/OrderSummary";
import GiftCouponCard from "../components/GiftCouponCard";

const CartPage = () => {
  const { cart } = useCartStore();

  return (
    <div className="py-10 md:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-bark mb-8">
          Your Basket
        </h1>

        <div className="md:gap-6 lg:flex lg:items-start xl:gap-8">
          <motion.div
            className="w-full flex-none lg:max-w-2xl xl:max-w-3xl"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {cart.length === 0 ? (
              <EmptyCartUI />
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <CartItem key={item._id} item={item} />
                ))}
              </div>
            )}
            {cart.length > 0 && <PeopleAlsoBought />}
          </motion.div>

          {cart.length > 0 && (
            <div className="mt-8 flex-1 space-y-6 lg:mt-0">
              <OrderSummary />
              <GiftCouponCard />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartPage;

const EmptyCartUI = () => (
  <motion.div
    className="flex flex-col items-center justify-center rounded-2xl border border-stone/80 bg-surface p-12 text-center shadow-card"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
  >
    <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-sage-soft text-sage-deep mb-4">
      <ShoppingBag className="h-8 w-8" aria-hidden="true" />
    </span>
    <h2 className="font-serif text-3xl font-semibold text-bark">
      Your basket is empty
    </h2>
    <p className="mt-2 text-sm text-bark-muted max-w-sm">
      Explore our natural skincare, soothing sleep blends, and wellbeing gift
      sets to add your first item.
    </p>
    <Link
      className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-sage-deep px-6 py-2.5 text-sm font-semibold text-surface hover:bg-sage-hover transition-colors"
      to="/category/all-products"
    >
      Start Shopping
    </Link>
  </motion.div>
);
