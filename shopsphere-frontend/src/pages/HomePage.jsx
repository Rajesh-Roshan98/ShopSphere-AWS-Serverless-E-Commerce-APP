import { useEffect, useState } from "react";
import {
  Sparkles,
  PackageX,
  Truck,
  RotateCcw,
  Lock,
  Headphones,
  ArrowDownRight,
} from "lucide-react";
import { fetchProducts, searchProducts } from "../api/catalogApi";
import SearchFilters from "../components/catalog/SearchFilters";
import ProductCard from "../components/catalog/ProductCard";

const HIGHLIGHTS = [
  {
    icon: Truck,
    title: "Free Express Delivery",
    desc: "Fast, tracked shipping on orders over $50",
    color: "text-indigo-600 bg-indigo-50",
  },
  {
    icon: RotateCcw,
    title: "30-Day Easy Returns",
    desc: "Hassle-free exchanges and full refunds",
    color: "text-emerald-600 bg-emerald-50",
  },
  {
    icon: Lock,
    title: "Protected Checkout",
    desc: "Your personal and payment details stay private",
    color: "text-violet-600 bg-violet-50",
  },
  {
    icon: Headphones,
    title: "24/7 Customer Care",
    desc: "Dedicated support whenever you need help",
    color: "text-amber-600 bg-amber-50",
  },
];

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAllProducts = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchProducts();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllProducts();
  }, []);

  const handleSearch = async (query) => {
    if (!query.trim()) {
      loadAllProducts();
      return;
    }
    try {
      setLoading(true);
      setError("");
      const data = await searchProducts(query.trim());
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts =
    selectedCategory === "All"
      ? products
      : products.filter((p) => p.category === selectedCategory);

  const scrollToCatalog = () => {
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="w-full bg-stone-50">
      {/* Editorial Hero */}
      <section className="relative w-full overflow-hidden border-b border-stone-200 bg-gradient-to-br from-stone-100 via-amber-50/40 to-stone-50">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-amber-200/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-stone-300/30 blur-3xl" />

        <div className="relative grid w-full grid-cols-1 items-center gap-10 px-4 py-14 sm:px-8 lg:grid-cols-12 lg:px-12 lg:py-20">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-white px-3.5 py-1 text-xs font-semibold text-amber-700 shadow-xs">
              <Sparkles className="h-3.5 w-3.5" /> New Season Arrivals
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-stone-900 sm:text-5xl lg:text-6xl">
              Everyday style, thoughtfully curated for you.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600">
              Explore electronics, fashion, accessories, and home essentials handpicked
              for quality, comfort, and lasting value.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={scrollToCatalog}
                className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600 cursor-pointer"
              >
                Explore Collection
                <ArrowDownRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("Electronics");
                  scrollToCatalog();
                }}
                className="rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-semibold text-stone-800 transition hover:border-amber-400 hover:text-amber-700 cursor-pointer"
              >
                Shop Electronics
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:col-span-5">
            {[
              { label: "Electronics", tone: "from-stone-900 to-stone-700", cat: "Electronics" },
              { label: "Fashion", tone: "from-amber-600 to-amber-500", cat: "Fashion" },
              { label: "Accessories", tone: "from-stone-800 to-amber-900", cat: "Accessories" },
              { label: "Home Appliances", tone: "from-zinc-700 to-stone-900", cat: "Home Appliances" },
            ].map((tile) => (
              <button
                key={tile.cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(tile.cat);
                  scrollToCatalog();
                }}
                className={`group flex h-32 flex-col justify-between rounded-2xl bg-gradient-to-br ${tile.tone} p-5 text-left text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md cursor-pointer`}
              >
                <span className="text-xs font-medium text-white/80">Collection</span>
                <span className="text-lg font-extrabold tracking-tight">{tile.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Storefront Trust Strip */}
      <section className="w-full border-b border-slate-200 bg-white px-4 py-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Search & Filters */}
      <section id="catalog" className="w-full border-b border-slate-200 bg-white px-4 py-6 sm:px-8 lg:px-12">
        <SearchFilters
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onSearchSubmit={handleSearch}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
        />
      </section>

      {/* Product Grid */}
      <section className="w-full px-4 py-10 sm:px-8 lg:px-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {searchQuery ? `Results for "${searchQuery}"` : "Featured Products"}
            </h2>
            <p className="text-xs text-slate-500">
              {selectedCategory === "All"
                ? "Showing all categories"
                : `Filtered by ${selectedCategory}`}
            </p>
          </div>
          <span className="rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-slate-600 shadow-xs ring-1 ring-slate-200">
            {filteredProducts.length} item(s)
          </span>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
            Unable to load products right now. Please try again in a moment.
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-20 text-center">
            <PackageX className="h-12 w-12 text-slate-400" />
            <p className="mt-3 text-base font-semibold text-slate-800">No products found</p>
            <p className="mt-1 text-xs text-slate-500">
              Try a different keyword or reset the category filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.productId} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
