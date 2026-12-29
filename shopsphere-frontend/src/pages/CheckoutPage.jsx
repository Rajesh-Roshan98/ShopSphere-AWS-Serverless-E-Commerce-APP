import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Lock, ArrowRight, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function CheckoutPage() {
  const { cartItems, subtotal, handleCheckout, loading } = useCart();
  const [confirmed, setConfirmed] = useState(null);

  const onConfirmOrder = async () => {
    try {
      const res = await handleCheckout();
      setConfirmed(res);
    } catch {
      // Error toast is already handled in CartContext
    }
  };

  if (confirmed) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
            Order Confirmed!
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Your checkout event has been published to <strong>Amazon EventBridge</strong> and
            recorded in <strong>Amazon RDS (MySQL)</strong>.
          </p>
          <p className="mt-4 text-lg font-bold text-slate-900">
            Total Paid: ₹{Number(confirmed.totalAmount).toLocaleString("en-IN")}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              View My Orders <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-slate-400" />
        <h2 className="mt-3 text-lg font-bold text-slate-900">Your cart is empty</h2>
        <Link to="/" className="mt-3 inline-block text-sm font-semibold text-indigo-600">
          Browse products →
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-extrabold text-slate-900">Review & Confirm Order</h1>
      <p className="mt-1 text-sm text-slate-500">
        Completing checkout triggers the EventBridge → Amazon RDS (MySQL) order pipeline.
      </p>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Order Items
        </h2>

        <div className="mt-4 divide-y divide-slate-100">
          {cartItems.map((item) => (
            <div key={item.productId} className="flex items-center justify-between py-3.5">
              <div>
                <p className="text-sm font-bold text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-500">
                  Qty: {item.quantity} × ₹{Number(item.price).toLocaleString("en-IN")}
                </p>
              </div>
              <p className="text-sm font-bold text-slate-900">
                ₹{(item.price * item.quantity).toLocaleString("en-IN")}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
          <span className="text-base font-bold text-slate-900">Total Amount</span>
          <span className="text-2xl font-extrabold text-indigo-600">
            ₹{subtotal.toLocaleString("en-IN")}
          </span>
        </div>

        <button
          disabled={loading}
          onClick={onConfirmOrder}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:opacity-50 cursor-pointer"
        >
          <Lock className="h-4 w-4" />
          {loading ? "Processing Order..." : "Place Order"}
        </button>
      </div>
    </div>
  );
}