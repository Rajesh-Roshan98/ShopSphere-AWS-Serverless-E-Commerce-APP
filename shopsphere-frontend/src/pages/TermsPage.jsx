export default function TermsPage() {
  return (
    <div className="w-full bg-stone-50 pb-16">
      <section className="w-full border-b border-stone-200 bg-gradient-to-br from-stone-100 via-amber-50/40 to-stone-50 px-4 py-12 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-700">Legal</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
            Terms of Service
          </h1>
          <p className="mt-2 text-xs text-stone-500">Last updated: December 2026</p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-6 px-4 pt-10 sm:px-8">
        {[
          {
            title: "1. Account Responsibilities",
            body: "You are responsible for maintaining the confidentiality of your login credentials and for all activity conducted under your ShopSphere account.",
          },
          {
            title: "2. Orders & Pricing",
            body: "All prices are displayed in the listed currency. We reserve the right to update product availability, specifications, or pricing prior to order confirmation.",
          },
          {
            title: "3. Returns & Refunds",
            body: "Eligible items may be returned within 30 days of delivery in original condition for an exchange or full refund.",
          },
          {
            title: "4. Acceptable Use",
            body: "You agree not to misuse the platform, attempt unauthorized access, or disrupt service availability for other customers.",
          },
        ].map((section) => (
          <div
            key={section.title}
            className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
          >
            <h2 className="text-base font-bold text-stone-900">{section.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">{section.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
