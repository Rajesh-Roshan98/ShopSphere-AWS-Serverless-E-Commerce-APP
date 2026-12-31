import { Link, useNavigate } from "react-router-dom";
import { Lock, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cartItems, subtotal, handleCheckout, loading } = useCart();

  const onConfirmOrder = async () => {
    try {
      const res = await handleCheckout();
      navigate("/order-success", {
        state: {
          idempotencyKey: res?.idempotencyKey,
          totalAmount: res?.totalAmount ?? subtotal,
        },
        replace: true,
      });
    } catch {
      // Error is handled in CartContext
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-stone-400" />
        <h2 className="mt-3 text-lg font-bold text-stone-900">Your cart is empty</h2>
        <Link
          to="/"
          className="mt-3 inline-block text-sm font-semibold text-amber-700 hover:underline"
        >
          Browse products →
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-extrabold text-stone-900">Review &amp; Confirm Order</h1>
      <p className="mt-1 text-sm text-stone-500">
        Please review your items carefully before placing your order.
      </p>

      <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
        <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Order Items
        </h2>

        <div className="mt-4 divide-y divide-stone-100">
          {cartItems.map((item) => (
            <div key={item.productId} className="flex items-center justify-between py-3.5">
              <div>
                <p className="text-sm font-bold text-stone-900">{item.title}</p>
                <p className="text-xs text-stone-500">
                  Qty: {item.quantity} × ₹{Number(item.price).toLocaleString("en-IN")}
                </p>
              </div>
              <p className="text-sm font-bold text-stone-900">
                ₹{(item.price * item.quantity).toLocaleString("en-IN")}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-stone-200 pt-4">
          <span className="text-base font-bold text-stone-900">Total Amount</span>
          <span className="text-2xl font-extrabold text-amber-600">
            ₹{subtotal.toLocaleString("en-IN")}
          </span>
        </div>

        <button
          disabled={loading}
          onClick={onConfirmOrder}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:opacity-50 cursor-pointer"
        >
          <Lock className="h-4 w-4" />
          {loading ? "Processing Order..." : "Place Order"}
        </button>
      </div>
    </div>
  );
}
