import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import HomePage from "./pages/HomePage";
import SignUpPage from "./pages/SignUpPage";
import LoginPage from "./pages/LoginPage";
import CategoryPage from "./pages/CategoryPage";
import CartPage from "./pages/CartPage";
import PurchaseSuccessPage from "./pages/PurchaseSuccessPage";
import PurchaseCancelPage from "./pages/PurchaseCancelPage";
import NotFoundPage from "./pages/NotFoundPage";

const AdminPage = lazy(() => import("./pages/AdminPage"));

import Navbar from "./components/Navbar";
import LoadingSpinner from "./components/LoadingSpinner";
import { useUserStore } from "./stores/useUserStore";
import { useCartStore } from "./stores/useCartStore";

function App() {
  const { user, checkAuth, checkingAuth } = useUserStore();
  const { getCartItems, clearCart } = useCartStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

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
      {/* Subtle organic sunlit wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(207,177,142,0.22)_0%,rgba(140,143,112,0.08)_45%,transparent_80%)]"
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-bark-subtle">
          <p className="font-serif text-base font-semibold text-bark">
            Little Sprouts &amp; Co
          </p>
          <p>Natural health &amp; botanical wellbeing · Crafted in the UK</p>
        </div>
      </footer>

      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "#fffdf9",
            color: "#3d3129",
            border: "1px solid #d3d1c4",
            borderRadius: "12px",
            fontSize: "0.875rem",
          },
        }}
      />
    </div>
  );
}

export default App;
