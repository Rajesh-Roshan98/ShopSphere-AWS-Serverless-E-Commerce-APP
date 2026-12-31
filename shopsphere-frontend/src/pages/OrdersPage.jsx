import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, ShoppingBag, IndianRupee, CheckCircle2, ArrowRight } from "lucide-react";
import { fetchOrders } from "../api/orderApi";
import { fetchProducts } from "../api/catalogApi";
import OrderSummaryCard from "../components/orders/OrderSummaryCard";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [productImages, setProductImages] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);
        const [ordersData, productsData] = await Promise.all([
          fetchOrders(),
          fetchProducts().catch(() => []),
        ]);
        const imgMap = {};
        if (Array.isArray(productsData)) {
          for (const p of productsData) {
            if (p.productId && p.imageUrl) {
              imgMap[p.productId] = p.imageUrl;
            }
          }
        }
        setProductImages(imgMap);
        setOrders(Array.isArray(ordersData) ? ordersData : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadOrders();
  }, []);

  const totalSpent = orders.reduce(
    (sum, o) => sum + Number(o.total_amount || 0),
    0
  );
  const latestStatus = orders[0]?.status || "—";

  return (
    <div className="w-full bg-stone-50 pb-16">
      {/* Editorial Header */}
      <section className="w-full border-b border-stone-200 bg-gradient-to-br from-stone-100 via-amber-50/40 to-stone-50 px-4 py-12 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Order History
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
              My Orders
            </h1>
            <p className="mt-2 text-sm text-stone-600">
              Track your purchases, review order details, and view payment totals.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-amber-600"
          >
            Continue Shopping
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-8">
        {/* KPI Summary Row */}
        {!loading && orders.length > 0 && (
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-stone-100 text-stone-800">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-stone-500">Total Orders</p>
                <p className="text-2xl font-extrabold text-stone-900">{orders.length}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <IndianRupee className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-stone-500">Total Spent</p>
                <p className="text-2xl font-extrabold text-stone-900">
                  ₹{totalSpent.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-stone-500">Latest Status</p>
                <p className="text-lg font-extrabold text-emerald-700">{latestStatus}</p>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
            Unable to load your orders right now. Please try again shortly.
          </div>
        )}

        <div className="space-y-4">
          {loading ? (
            [1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-28 animate-pulse rounded-2xl border border-stone-200 bg-white"
              />
            ))
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white py-20 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-100 text-stone-400">
                <Package className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-base font-bold text-stone-900">No orders yet</h2>
              <p className="mt-1 max-w-xs text-xs text-stone-500">
                When you place an order, it will appear here with full status and receipt details.
              </p>
              <Link
                to="/"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-600"
              >
                Explore Products
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            orders.map((order) => (
              <OrderSummaryCard
                key={order.order_id}
                order={order}
                productImages={productImages}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
