import { Link } from "react-router-dom";
import { CheckCircle2, Calendar, Receipt, Package } from "lucide-react";

export default function OrderSummaryCard({ order, productImages = {} }) {
  const formattedDate = order.created_at
    ? new Date(order.created_at).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Just now";

  const status = order.status || "CONFIRMED";
  const items = Array.isArray(order.items) ? order.items : [];

  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs transition hover:border-amber-300 hover:shadow-md">
      <div className="flex flex-col justify-between gap-4 border-b border-stone-100 bg-stone-50/70 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-stone-900 text-amber-400">
            <Package className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {status}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-mono font-medium text-stone-600 ring-1 ring-stone-200">
                <Receipt className="h-3 w-3" /> Order #{order.order_id}
              </span>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-stone-500">
              <Calendar className="h-3.5 w-3.5 text-amber-600" /> Placed on {formattedDate}
            </p>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-xs font-medium text-stone-500">Amount Paid</p>
          <p className="text-2xl font-extrabold tracking-tight text-stone-900">
            ₹{Number(order.total_amount).toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {items.length > 0 && (
        <div className="divide-y divide-stone-100 px-5 py-2">
          {items.map((item, idx) => {
            const imgSrc =
              item.imageUrl ||
              productImages[item.product_id] ||
              "https://placehold.co/200x200/f5f5f4/78716c?text=Item";
            return (
              <div
                key={`${item.product_id || idx}`}
                className="flex items-center justify-between gap-4 py-3 text-sm"
              >
                <Link
                  to={`/products/${item.product_id}`}
                  className="flex min-w-0 items-center gap-3.5 group"
                >
                  <img
                    src={imgSrc}
                    alt={item.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src =
                        "https://placehold.co/200x200/f5f5f4/78716c?text=Item";
                    }}
                    className="h-14 w-14 shrink-0 rounded-xl border border-stone-200 object-cover transition group-hover:scale-105"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-stone-900 group-hover:text-amber-700 transition-colors">
                      {item.title}
                    </p>
                    <p className="text-xs text-stone-500">
                      Qty {item.quantity} × ₹{Number(item.price).toLocaleString("en-IN")}
                    </p>
                  </div>
                </Link>
                <p className="shrink-0 font-bold text-stone-800">
                  ₹{(Number(item.price) * Number(item.quantity)).toLocaleString("en-IN")}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
