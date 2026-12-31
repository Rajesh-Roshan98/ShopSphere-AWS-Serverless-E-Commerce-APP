import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, Package, ShoppingBag } from "lucide-react";
import { formatPrice } from "../utils/format";

export default function OrderSuccessPage() {
  const { state } = useLocation();
  const idempotencyKey = state?.idempotencyKey;
  const totalAmount = state?.totalAmount;

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
          Order Placed Successfully
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Your checkout has been initiated and is being processed asynchronously.
        </p>

        {(idempotencyKey || totalAmount !== undefined) && (
          <div className="mt-6 space-y-2 rounded-xl bg-slate-50 p-4 text-left text-xs text-slate-700">
            {idempotencyKey && (
              <div className="flex justify-between gap-4">
                <span className="font-semibold text-slate-500">Reference ID</span>
                <span className="break-all font-mono">{idempotencyKey}</span>
              </div>
            )}
            {totalAmount !== undefined && (
              <div className="flex justify-between gap-4">
                <span className="font-semibold text-slate-500">Total Amount</span>
                <span className="font-bold text-slate-900">
                  {formatPrice(totalAmount)}
                </span>
              </div>
            )}
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/orders"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-600"
          >
            <Package className="h-4 w-4" />
            View Orders
          </Link>
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ShoppingBag className="h-4 w-4" />
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
