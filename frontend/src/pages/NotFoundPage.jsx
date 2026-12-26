import { Link } from "react-router-dom";
import { ArrowLeft, Sprout } from "lucide-react";
import { useStoreSettingsStore } from "../stores/useStoreSettingsStore";

const NotFoundPage = () => {
  const { settings } = useStoreSettingsStore();

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full rounded-2xl border border-stone/80 bg-surface p-8 text-center shadow-card">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft text-sage-deep mb-4">
          <Sprout size={26} aria-hidden="true" />
        </span>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage-deep">
          404 · Page Not Found
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-bark">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm text-bark-muted">
          The page you were looking for could not be found. Let&apos;s bring you
          back to {settings.storeName}.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-sage-deep hover:bg-sage-hover px-6 py-2.5 text-sm font-semibold text-surface transition-colors"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Return Home</span>
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
