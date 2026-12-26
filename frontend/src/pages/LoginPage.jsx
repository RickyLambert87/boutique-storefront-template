import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { LogIn, Mail, Lock, ArrowRight, Loader } from "lucide-react";
import { useUserStore } from "../stores/useUserStore";
import { useStoreSettingsStore } from "../stores/useStoreSettingsStore";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { login, loading } = useUserStore();
  const { settings } = useStoreSettingsStore();

  const handleSubmit = (e) => {
    e.preventDefault();
    login(email, password);
  };

  return (
    <div className="flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <motion.div
        className="sm:mx-auto sm:w-full sm:max-w-md text-center"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="font-serif text-4xl font-semibold text-bark">
          Welcome Back
        </h1>
        <p className="mt-2 text-sm text-bark-muted">
          Log in to access your basket and rewards.
        </p>
      </motion.div>

      <motion.div
        className="mt-8 sm:mx-auto sm:w-full sm:max-w-md"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
      >
        <div className="bg-surface border border-stone/80 py-8 px-6 shadow-card rounded-2xl sm:px-10">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-bark mb-1"
              >
                Email address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-bark-subtle" aria-hidden="true" />
                </div>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full min-h-[44px] px-3.5 py-2.5 pl-10 bg-linen border border-stone rounded-xl text-sm text-bark placeholder-bark-subtle focus:bg-surface focus:outline-none focus:border-sage-deep"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-bark mb-1"
              >
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-bark-subtle" aria-hidden="true" />
                </div>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full min-h-[44px] px-3.5 py-2.5 pl-10 bg-linen border border-stone rounded-xl text-sm text-bark placeholder-bark-subtle focus:bg-surface focus:outline-none focus:border-sage-deep"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[46px] flex justify-center items-center gap-2 py-2.5 px-5 rounded-full text-sm font-semibold text-surface bg-sage-deep hover:bg-sage-hover transition-colors disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>Log In</span>
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-bark-muted">
            New to {settings.storeName}?{" "}
            <Link
              to="/signup"
              className="font-semibold text-sage-deep hover:text-sage-hover inline-flex items-center gap-1"
            >
              <span>Create an account</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
