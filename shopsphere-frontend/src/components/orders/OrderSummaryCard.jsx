import { CheckCircle2, Calendar, Receipt } from "lucide-react";

export default function OrderSummaryCard({ order }) {
  const formattedDate = order.created_at
    ? new Date(order.created_at).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Just now";

  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {order.status || "CONFIRMED"}
          </span>
          <span className="flex items-center gap-1 text-xs font-mono text-slate-500">
            <Receipt className="h-3.5 w-3.5" /> Order #{order.order_id}
          </span>
        </div>

        <p className="flex items-center gap-1.5 text-xs text-slate-500">
          <Calendar className="h-3.5 w-3.5" /> Ordered on {formattedDate}
        </p>
      </div>

      <div className="text-left sm:text-right">
        <p className="text-xs font-medium text-slate-500">Amount Paid</p>
        <p className="text-xl font-extrabold text-slate-900">
          ₹{Number(order.total_amount).toLocaleString("en-IN")}
        </p>
      </div>
    </div>
  );
}