import { Link } from "react-router-dom";
import {
  Mail,
  CheckCircle2,
  Package,
  Settings,
  ShoppingBag,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function ProfilePage() {
  const { user } = useAuth();
  const { totalItems } = useCart();

  const initials = (user?.name || user?.email || "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="w-full bg-stone-50 pb-16">
      <section className="w-full border-b border-stone-200 bg-gradient-to-br from-stone-100 via-amber-50/40 to-stone-50 px-4 py-12 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
            Account
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
            My Profile
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            View your personal details, account status, and quick shortcuts.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-8">
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
          <div className="h-28 w-full bg-gradient-to-r from-stone-950 via-stone-900 to-amber-900" />
          <div className="px-6 pb-8 sm:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="flex items-start gap-4">
                <div className="-mt-10 flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-stone-900 text-2xl font-extrabold text-amber-400 shadow-md">
                  {initials}
                </div>
                <div className="pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-extrabold text-stone-900">
                      {user?.name || "ShopSphere Member"}
                    </h2>
                    {user?.emailVerified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verified
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-stone-500">
                    <Mail className="h-3.5 w-3.5 text-amber-600" />
                    {user?.email || "—"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2 sm:pt-0">
                <Link
                  to="/settings"
                  className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 transition hover:border-amber-400"
                >
                  <Settings className="h-3.5 w-3.5" />
                  Settings
                </Link>
                <Link
                  to="/orders"
                  className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-amber-600"
                >
                  <Package className="h-3.5 w-3.5" />
                  View Orders
                </Link>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Account Status
                </div>
                <p className="mt-2 text-base font-bold text-stone-900">Active &amp; Protected</p>
              </div>

              <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
                  <ShoppingBag className="h-4 w-4 text-amber-600" />
                  Items in Cart
                </div>
                <p className="mt-2 text-base font-bold text-stone-900">{totalItems} item(s)</p>
              </div>

              <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
                  <Package className="h-4 w-4 text-stone-700" />
                  Orders &amp; History
                </div>
                <Link
                  to="/orders"
                  className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-amber-700 hover:underline"
                >
                  Open Order History <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
