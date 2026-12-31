import apiClient from "./apiClient";

export const fetchCart = async () => apiClient.get("/cart");

export const addToCart = async ({ productId, title, price, quantity, imageUrl }) =>
  apiClient.post("/cart", { productId, title, price, quantity, imageUrl });

export const updateCart = async ({ productId, quantity }) =>
  apiClient.put("/cart", { productId, quantity });

export const removeFromCart = async (productId) =>
  apiClient.delete(`/cart/${productId}`);

export const checkoutCart = async (idempotencyKey = crypto.randomUUID()) =>
  apiClient.post(
    "/cart/checkout",
    {},
    {
      headers: { "Idempotency-Key": idempotencyKey },
    }
  );