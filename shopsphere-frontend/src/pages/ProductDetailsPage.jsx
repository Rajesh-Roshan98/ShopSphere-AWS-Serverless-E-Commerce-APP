import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Tag, Package, ShieldCheck, Minus, Plus, ShoppingCart } from "lucide-react";
import { fetchProductById } from "../api/catalogApi";
import { useCart } from "../context/CartContext";
import { useSettings } from "../context/SettingsContext";

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { handleAddToCart, loading: cartLoading } = useCart();
  const { formatMoney } = useSettings();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        const data = await fetchProductById(id);
        setProduct(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-lg font-bold text-slate-800">{error || "Product not found"}</p>
        <Link to="/" className="mt-4 inline-block text-sm font-semibold text-indigo-600">
          ← Back to all products
        </Link>
      </div>
    );
  }

  const maxQty = Math.min(10, product.stock || 1);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Products
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <img
              src={
                product.imageUrl ||
                "https://placehold.co/1200x800/f1f5f9/334155?text=Product"
              }
              alt={product.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src =
                  "https://placehold.co/1200x800/f1f5f9/334155?text=Product";
              }}
              className="h-72 w-full object-cover sm:h-96"
            />
            <div className="p-6 sm:p-8">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                {product.category}
              </span>
              <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {product.title}
              </h1>

              <div className="mt-4 flex flex-wrap gap-5 text-sm text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Tag className="h-4 w-4 text-indigo-600" /> {product.brand}
                </span>
                <span className="flex items-center gap-1.5">
                  <Package className="h-4 w-4 text-indigo-600" /> {product.stock} in stock
                </span>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-6 text-sm leading-relaxed text-slate-600">
                {product.description ||
                  "Handpicked everyday essential with fast delivery and easy 30-day returns."}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Unit Price
            </p>
            <p className="mt-1 text-3xl font-extrabold text-slate-900">
              {formatMoney(product.price)}
              <span className="text-sm font-normal text-slate-500"> / item</span>
            </p>

            <div className="mt-6 flex items-center justify-between rounded-xl border border-slate-200 p-3">
              <span className="text-sm font-medium text-slate-700">Quantity</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-100 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-6 text-center text-sm font-bold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-100 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-slate-600">Total</span>
              <span className="text-lg font-bold text-slate-900">
                {formatMoney(product.price * quantity)}
              </span>
            </div>

            <button
              disabled={cartLoading || product.stock <= 0}
              onClick={() =>
                handleAddToCart({
                  productId: product.productId,
                  title: product.title,
                  price: product.price,
                  quantity,
                  imageUrl: product.imageUrl,
                })
              }
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600 disabled:opacity-50 cursor-pointer"
            >
              <ShoppingCart className="h-4 w-4" />
              {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
            </button>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> Fast, protected checkout
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}