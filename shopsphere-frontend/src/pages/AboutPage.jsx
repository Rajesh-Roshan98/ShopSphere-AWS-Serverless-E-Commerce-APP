import { Link } from "react-router-dom";
import { Award, Heart, Globe, Sparkles, ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="w-full bg-stone-50">
      <section className="relative w-full overflow-hidden border-b border-stone-200 bg-gradient-to-br from-stone-100 via-amber-50/40 to-stone-50 px-4 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-amber-200/35 blur-3xl" />
        <div className="relative mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-white px-3.5 py-1 text-xs font-semibold text-amber-700 shadow-xs">
            <Sparkles className="h-3.5 w-3.5" /> Our Story
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Curated quality for everyday living.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            ShopSphere was created to bring thoughtfully selected electronics, fashion,
            accessories, and home essentials together in one clean, reliable storefront.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            { value: "10K+", label: "Happy Customers" },
            { value: "500+", label: "Curated Products" },
            { value: "99%", label: "On-Time Delivery" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs"
            >
              <p className="text-4xl font-extrabold text-amber-600">{stat.value}</p>
              <p className="mt-1 text-sm font-medium text-slate-600">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: Award,
              title: "Quality First",
              desc: "Every product is carefully vetted for durability, design, and lasting value.",
              tone: "bg-indigo-50 text-indigo-600",
            },
            {
              icon: Heart,
              title: "Customer Obsessed",
              desc: "Effortless 30-day returns and friendly support whenever you need a hand.",
              tone: "bg-rose-50 text-rose-600",
            },
            {
              icon: Globe,
              title: "Always Reliable",
              desc: "Fast, tracked shipping and a smooth checkout experience on every device.",
              tone: "bg-emerald-50 text-emerald-600",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-6 rounded-2xl bg-gradient-to-r from-stone-950 via-stone-900 to-amber-950 p-10 text-white sm:flex-row">
          <div>
            <h2 className="text-2xl font-extrabold">Ready to explore?</h2>
            <p className="mt-1 text-sm text-slate-300">
              Browse our latest arrivals across every category.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-indigo-50"
          >
            Start Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
