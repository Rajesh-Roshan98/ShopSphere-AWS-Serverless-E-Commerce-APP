export default function PrivacyPolicyPage() {
  return (
    <div className="w-full bg-stone-50 pb-16">
      <section className="w-full border-b border-stone-200 bg-gradient-to-br from-stone-100 via-amber-50/40 to-stone-50 px-4 py-12 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-700">Legal</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-stone-500">Last updated: December 2026</p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-6 px-4 pt-10 sm:px-8">
        {[
          {
            title: "1. Information We Collect",
            body: "We collect only the information needed to fulfill your orders and manage your account, including your name, email address, order history, and communication preferences.",
          },
          {
            title: "2. How We Use Your Information",
            body: "Your data is used to process orders, provide shipping updates, respond to support requests, improve our storefront, and protect against unauthorized access.",
          },
          {
            title: "3. Data Protection & Retention",
            body: "We apply industry-standard encryption in transit and at rest. We never sell or rent your personal data to third-party advertisers.",
          },
          {
            title: "4. Your Rights",
            body: "You may request access to, correction of, or deletion of your account information at any time by contacting support@shopsphere.store.",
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
