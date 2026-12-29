import apiClient from "./apiClient";

export const fetchCart = async () => apiClient.get("/cart");

export const addToCart = async ({ productId, title, price, quantity }) =>
  apiClient.post("/cart", { productId, title, price, quantity });

export const updateCart = async ({ productId, quantity }) =>
  apiClient.put("/cart", { productId, quantity });

export const removeFromCart = async (productId) =>
  apiClient.delete(`/cart/${productId}`);

export const checkoutCart = async () => apiClient.post("/cart/checkout");