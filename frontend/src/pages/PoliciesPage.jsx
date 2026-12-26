import { Link } from "react-router-dom";
import { ArrowLeft, Truck, RotateCcw, Shield, Mail } from "lucide-react";
import { useStoreSettingsStore } from "../stores/useStoreSettingsStore";

const PoliciesPage = () => {
  const { settings } = useStoreSettingsStore();
  const policies = settings.policies || {};

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-bark-muted hover:text-sage-deep transition-colors"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to {settings.storeName}</span>
        </Link>
      </div>

      <header className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage-deep">
          Customer Information
        </p>
        <h1 className="mt-1 font-serif text-4xl sm:text-5xl font-semibold text-bark">
          Store Policies
        </h1>
        <p className="mt-2 text-base text-bark-muted">
          Delivery times, returns, and how {settings.storeName} handles your
          information.
        </p>
      </header>

      <div className="space-y-6">
        <section
          id="delivery"
          className="scroll-mt-28 rounded-2xl border border-stone/80 bg-surface p-6 sm:p-8 shadow-card"
        >
          <div className="flex items-center gap-3 mb-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sage-soft text-sage-deep">
              <Truck size={20} aria-hidden="true" />
            </span>
            <h2 className="font-serif text-3xl font-semibold text-bark">
              Delivery Information
            </h2>
          </div>
          <p className="text-sm sm:text-base text-bark-muted leading-relaxed whitespace-pre-line">
            {policies.delivery || "Delivery details have not been added yet."}
          </p>
        </section>

        <section
          id="returns"
          className="scroll-mt-28 rounded-2xl border border-stone/80 bg-surface p-6 sm:p-8 shadow-card"
        >
          <div className="flex items-center gap-3 mb-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sage-soft text-sage-deep">
              <RotateCcw size={20} aria-hidden="true" />
            </span>
            <h2 className="font-serif text-3xl font-semibold text-bark">
              Returns &amp; Refunds
            </h2>
          </div>
          <p className="text-sm sm:text-base text-bark-muted leading-relaxed whitespace-pre-line">
            {policies.returns || "Returns policy has not been added yet."}
          </p>
        </section>

        <section
          id="privacy"
          className="scroll-mt-28 rounded-2xl border border-stone/80 bg-surface p-6 sm:p-8 shadow-card"
        >
          <div className="flex items-center gap-3 mb-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sage-soft text-sage-deep">
              <Shield size={20} aria-hidden="true" />
            </span>
            <h2 className="font-serif text-3xl font-semibold text-bark">
              Privacy Notice
            </h2>
          </div>
          <p className="text-sm sm:text-base text-bark-muted leading-relaxed whitespace-pre-line">
            {policies.privacy || "Privacy notice has not been added yet."}
          </p>
        </section>

        {settings.contactEmail && (
          <div className="rounded-2xl border border-stone/80 bg-oat/70 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Mail size={20} className="text-sage-deep shrink-0" aria-hidden="true" />
              <p className="text-sm text-bark">
                Questions about an order? Email us at{" "}
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="font-semibold text-sage-deep underline underline-offset-4"
                >
                  {settings.contactEmail}
                </a>
                .
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PoliciesPage;
