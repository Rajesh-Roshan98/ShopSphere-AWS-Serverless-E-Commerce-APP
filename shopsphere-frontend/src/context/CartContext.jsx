import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { fetchCart, addToCart, updateCart, removeFromCart, checkoutCart } from "../api/cartApi";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchCart();
      setCartItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load cart:", err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const handleAddToCart = async (payload) => {
    try {
      setLoading(true);
      await addToCart(payload);
      await refreshCart();
      setIsCartOpen(true);
      showToast(`Added ${payload.quantity} item(s) to cart (held 15 min)`);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCart = async (productId, quantity) => {
    if (quantity < 1 || quantity > 10) return;
    try {
      setLoading(true);
      await updateCart({ productId, quantity });
      await refreshCart();
      showToast("Cart quantity updated");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromCart = async (productId) => {
    try {
      setLoading(true);
      await removeFromCart(productId);
      await refreshCart();
      showToast("Item removed from cart");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCheckout = async () => {
    try {
      setLoading(true);
      const result = await checkoutCart();
      setCartItems([]);
      setIsCartOpen(false);
      showToast("Order confirmed! Sent to EventBridge.");
      return result;
    } catch (err) {
      showToast(err.message, "error");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const totalItems = cartItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalItems,
        subtotal,
        isCartOpen,
        setIsCartOpen,
        loading,
        refreshCart,
        handleAddToCart,
        handleUpdateCart,
        handleRemoveFromCart,
        handleCheckout,
      }}
    >
      {children}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-fade-in">
          <div
            className={`rounded-xl px-4 py-3 text-sm font-medium shadow-lg border ${
              toast.type === "error"
                ? "bg-red-50 border-red-200 text-red-700"
                : "bg-slate-900 border-slate-800 text-white"
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);