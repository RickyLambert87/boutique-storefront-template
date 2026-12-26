import {
  ShoppingBag,
  UserPlus,
  LogIn,
  LogOut,
  ShieldCheck,
  Sprout,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useUserStore } from "../stores/useUserStore";
import { useCartStore } from "../stores/useCartStore";
import { useStoreSettingsStore } from "../stores/useStoreSettingsStore";

const Navbar = () => {
  const { user, logout } = useUserStore();
  const isAdmin = user?.role === "admin";
  const { cart } = useCartStore();
  const { settings } = useStoreSettingsStore();

  const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);

  return (
    <header className="sticky top-0 w-full bg-linen/95 backdrop-blur-md border-b border-stone/80 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-wrap justify-between items-center gap-y-2.5 gap-x-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-bark hover:text-sage-deep transition-colors"
          >
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={`${settings.storeName} logo`}
                className="h-9 w-9 rounded-full object-cover border border-stone/80 bg-surface shrink-0"
              />
            ) : (
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-sage-deep text-surface shadow-sm shrink-0">
                <Sprout size={19} aria-hidden="true" />
              </span>
            )}
            <span className="font-serif text-xl sm:text-3xl font-semibold tracking-tight">
              {settings.storeName}
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="flex flex-wrap items-center gap-1.5 sm:gap-3"
          >
            <Link
              to="/"
              className="px-2 py-2 text-sm font-medium text-bark-muted hover:text-sage-deep transition-colors"
            >
              Home
            </Link>

            <Link
              to="/category/all-products"
              className="px-2 py-2 text-sm font-medium text-bark-muted hover:text-sage-deep transition-colors"
            >
              Shop All
            </Link>

            {user && (
              <Link
                to="/cart"
                aria-label={`Shopping basket with ${totalItems} items`}
                className="relative inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-full text-sm font-medium text-bark hover:bg-oat transition-colors"
              >
                <ShoppingBag size={19} aria-hidden="true" />
                <span className="hidden sm:inline">Basket</span>
                {totalItems > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-sage-deep text-surface text-xs font-semibold">
                    {totalItems}
                  </span>
                )}
              </Link>
            )}

            {isAdmin && (
              <Link
                to="/secret-dashboard"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-full bg-sand-soft border border-sand text-bark hover:bg-sand/40 text-sm font-medium transition-colors"
              >
                <ShieldCheck size={17} aria-hidden="true" />
                <span className="hidden sm:inline">Admin</span>
              </Link>
            )}

            {user ? (
              <button
                type="button"
                onClick={() => logout()}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full border border-stone bg-surface text-bark hover:bg-oat text-sm font-medium transition-colors"
              >
                <LogOut size={17} aria-hidden="true" />
                <span className="hidden sm:inline">Log Out</span>
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 min-h-[40px] sm:min-h-[44px] rounded-full border border-stone bg-surface text-bark hover:bg-oat text-sm font-medium transition-colors"
                >
                  <LogIn size={16} aria-hidden="true" />
                  <span>Log In</span>
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 min-h-[40px] sm:min-h-[44px] rounded-full bg-sage-deep hover:bg-sage-hover text-surface text-sm font-medium transition-colors shadow-sm"
                >
                  <UserPlus size={16} aria-hidden="true" />
                  <span>Sign Up</span>
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
