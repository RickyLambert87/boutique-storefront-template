import { lazy, Suspense, useEffect } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import HomePage from "./pages/HomePage";
import SignUpPage from "./pages/SignUpPage";
import LoginPage from "./pages/LoginPage";
import CategoryPage from "./pages/CategoryPage";
import CartPage from "./pages/CartPage";
import PurchaseSuccessPage from "./pages/PurchaseSuccessPage";
import PurchaseCancelPage from "./pages/PurchaseCancelPage";
import PoliciesPage from "./pages/PoliciesPage";
import NotFoundPage from "./pages/NotFoundPage";

import Navbar from "./components/Navbar";
import LoadingSpinner from "./components/LoadingSpinner";
import { useUserStore } from "./stores/useUserStore";
import { useCartStore } from "./stores/useCartStore";
import { useStoreSettingsStore } from "./stores/useStoreSettingsStore";

const AdminPage = lazy(() => import("./pages/AdminPage"));

function App() {
  const { user, checkAuth, checkingAuth } = useUserStore();
  const { getCartItems, clearCart } = useCartStore();
  const { settings, fetchSettings } = useStoreSettingsStore();

  useEffect(() => {
    fetchSettings();
    checkAuth();
  }, [fetchSettings, checkAuth]);

  useEffect(() => {
    if (!user) {
      clearCart({ syncServer: false });
      return;
    }

    getCartItems();
  }, [getCartItems, clearCart, user]);

  if (checkingAuth) return <LoadingSpinner />;

  return (
    <div className="min-h-screen flex flex-col bg-linen text-bark relative overflow-x-hidden">
      {/* Subtle sunlit wash matching the active theme */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgb(var(--color-sand)_/_0.22)_0%,rgb(var(--color-sage)_/_0.08)_45%,transparent_80%)]"
      />

      <Navbar />

      <main className="relative z-10 flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/signup"
            element={!user ? <SignUpPage /> : <Navigate to="/" />}
          />
          <Route
            path="/login"
            element={!user ? <LoginPage /> : <Navigate to="/" />}
          />
          <Route
            path="/secret-dashboard"
            element={
              user?.role === "admin" ? (
                <Suspense fallback={<LoadingSpinner fullScreen={false} />}>
                  <AdminPage />
                </Suspense>
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route path="/category/:category" element={<CategoryPage />} />
          <Route path="/policies" element={<PoliciesPage />} />
          <Route
            path="/cart"
            element={user ? <CartPage /> : <Navigate to="/login" />}
          />
          <Route
            path="/purchase-success"
            element={user ? <PurchaseSuccessPage /> : <Navigate to="/login" />}
          />
          <Route
            path="/purchase-cancel"
            element={user ? <PurchaseCancelPage /> : <Navigate to="/login" />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <footer className="relative z-10 border-t border-stone/70 bg-surface/70 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-bark-subtle">
          <div className="text-center md:text-left">
            <p className="font-serif text-base font-semibold text-bark">
              {settings.storeName}
            </p>
            {settings.footerText && <p className="mt-0.5">{settings.footerText}</p>}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/policies#delivery"
              className="hover:text-sage-deep transition-colors"
            >
              Delivery
            </Link>
            <Link
              to="/policies#returns"
              className="hover:text-sage-deep transition-colors"
            >
              Returns
            </Link>
            <Link
              to="/policies#privacy"
              className="hover:text-sage-deep transition-colors"
            >
              Privacy
            </Link>
            {settings.contactEmail && (
              <a
                href={`mailto:${settings.contactEmail}`}
                className="hover:text-sage-deep transition-colors"
              >
                {settings.contactEmail}
              </a>
            )}
          </div>
        </div>
      </footer>

      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "rgb(var(--color-surface))",
            color: "rgb(var(--color-bark))",
            border: "1px solid rgb(var(--color-stone))",
            borderRadius: "12px",
            fontSize: "0.875rem",
          },
        }}
      />
    </div>
  );
}

export default App;
