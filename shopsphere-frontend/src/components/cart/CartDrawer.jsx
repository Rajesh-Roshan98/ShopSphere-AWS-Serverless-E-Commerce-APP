import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X, Trash2, Clock, ShoppingBag, ArrowRight, Minus, Plus, LogIn } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";

function HoldCountdown({ expiresAt }) {
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, expiresAt - Math.floor(Date.now() / 1000))
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining(Math.max(0, expiresAt - Math.floor(Date.now() / 1000)));
    }, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  const mins = String(Math.floor(remaining / 60)).padStart(2, "0");
  const secs = String(remaining % 60).padStart(2, "0");

  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
      <Clock className="h-3 w-3" />
      {remaining > 0 ? `Held ${mins}:${secs}` : "Hold expired"}
    </span>
  );
}

export default function CartDrawer() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const {
    cartItems,
    subtotal,
    isCartOpen,
    setIsCartOpen,
    handleUpdateCart,
    handleRemoveFromCart,
    loading,
  } = useCart();

  // Lock background page scroll while cart drawer is open
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
        onClick={() => setIsCartOpen(false)}
      />

      <aside className="relative z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-amber-600" />
            <h2 className="text-base font-bold text-stone-900">Your Shopping Cart</h2>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {!isAuthenticated ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-100 text-amber-600">
                <LogIn className="h-7 w-7" />
              </div>
              <p className="mt-4 text-base font-bold text-stone-900">
                Sign in to view your cart
              </p>
              <p className="mt-1 max-w-xs text-xs text-stone-500">
                Log in to see your saved items and complete your checkout securely.
              </p>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  navigate("/login");
                }}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-600 cursor-pointer"
              >
                <LogIn className="h-4 w-4" />
                Sign In
              </button>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="mt-4 text-sm font-semibold text-slate-800">
                Your cart is empty
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Add products to reserve stock for 15 minutes.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.productId}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      {item.imageUrl && (
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                          className="h-14 w-14 shrink-0 rounded-lg border border-stone-200 object-cover"
                        />
                      )}
                      <div>
                        <h3 className="text-sm font-bold text-stone-900">{item.title}</h3>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          disabled={loading || item.quantity <= 1}
                          onClick={() => handleUpdateCart(item.productId, item.quantity - 1)}
                          className="flex h-6 w-6 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-4 text-center text-xs font-bold text-slate-800">
                          {item.quantity}
                        </span>
                        <button
                          disabled={loading || item.quantity >= 10}
                          onClick={() => handleUpdateCart(item.productId, item.quantity + 1)}
                          className="flex h-6 w-6 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <span className="text-xs text-slate-500">
                          × ₹{Number(item.price).toLocaleString("en-IN")}
                        </span>
                      </div>
                      </div>
                    </div>
                    <button
                      disabled={loading}
                      onClick={() => handleRemoveFromCart(item.productId)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      title="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    {item.expiresAt && <HoldCountdown expiresAt={item.expiresAt} />}
                    <span className="text-sm font-bold text-slate-900">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {isAuthenticated && cartItems.length > 0 && (
          <div className="border-t border-stone-200 bg-stone-50 p-6">
            <div className="mb-4 flex items-center justify-between text-sm">
              <span className="font-medium text-stone-600">Total Payable</span>
              <span className="text-xl font-extrabold text-stone-900">
                ₹{subtotal.toLocaleString("en-IN")}
              </span>
            </div>
            <button
              onClick={() => {
                setIsCartOpen(false);
                navigate("/checkout");
              }}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600 cursor-pointer"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}