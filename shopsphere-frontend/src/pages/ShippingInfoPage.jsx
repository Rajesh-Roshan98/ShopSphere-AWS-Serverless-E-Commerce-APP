import { Truck, RotateCcw, Clock, ShieldCheck } from "lucide-react";

export default function ShippingInfoPage() {
  return (
    <div className="w-full bg-stone-50 pb-16">
      <section className="w-full border-b border-stone-200 bg-gradient-to-br from-stone-100 via-amber-50/40 to-stone-50 px-4 py-12 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
            Delivery &amp; Returns
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
            Shipping Information
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Clear timelines, reliable carriers, and effortless returns on every order.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-6 px-4 pt-10 sm:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {[
            {
              icon: Truck,
              title: "Standard Shipping",
              desc: "3–5 business days across India. Free on orders above ₹999.",
            },
            {
              icon: Clock,
              title: "Express Delivery",
              desc: "1–2 business days to major metro cities with real-time tracking.",
            },
            {
              icon: RotateCcw,
              title: "30-Day Easy Returns",
              desc: "Request a pickup from your Orders page within 30 days of delivery.",
            },
            {
              icon: ShieldCheck,
              title: "Protected Packages",
              desc: "Every shipment is carefully packed and covered against transit damage.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-base font-bold text-stone-900">{item.title}</h2>
                <p className="mt-1.5 text-sm text-stone-600">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
