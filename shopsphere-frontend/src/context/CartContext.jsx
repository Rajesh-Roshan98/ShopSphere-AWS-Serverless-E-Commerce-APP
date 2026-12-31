import { createContext, useContext, useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";
import { fetchCart, addToCart, updateCart, removeFromCart, checkoutCart } from "../api/cartApi";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const showToast = useCallback((message, type = "success") => {
    if (type === "error") {
      toast.error(message);
    } else {
      toast.success(message);
    }
  }, []);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCartItems([]);
      return;
    }
    try {
      setLoading(true);
      const data = await fetchCart();
      setCartItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load cart:", err.message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const handleAddToCart = async (payload) => {
    try {
      setLoading(true);
      await addToCart(payload);
      await refreshCart();
      setIsCartOpen(true);
      showToast(`Added ${payload.quantity} item(s) to cart`);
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
      showToast("Order placed successfully!");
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
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
