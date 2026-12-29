import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import { fetchOrders } from "../api/orderApi";
import OrderSummaryCard from "../components/orders/OrderSummaryCard";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);
        const data = await fetchOrders();
        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadOrders();
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-extrabold text-slate-900">My Orders</h1>
      <p className="mt-1 text-sm text-slate-500">
        Relational order records retrieved from Amazon RDS (MySQL).
      </p>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mt-6 space-y-4">
        {loading ? (
          [1, 2].map((n) => (
            <div key={n} className="h-24 animate-pulse rounded-2xl bg-slate-200" />
          ))
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
            <Package className="mx-auto h-9 w-9 text-slate-400" />
            <p className="mt-3 text-sm font-semibold text-slate-800">No orders yet</p>
            <Link to="/" className="mt-2 inline-block text-xs font-semibold text-indigo-600">
              Browse products →
            </Link>
          </div>
        ) : (
          orders.map((order) => <OrderSummaryCard key={order.order_id} order={order} />)
        )}
      </div>
    </div>
  );
}