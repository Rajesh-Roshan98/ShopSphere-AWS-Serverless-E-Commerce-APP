import apiClient from "./apiClient";

export const fetchProducts = async () => apiClient.get("/products");

export const fetchProductById = async (productId) =>
  apiClient.get(`/products/${productId}`);

export const searchProducts = async (query) =>
  apiClient.get("/products/search", { params: { q: query } });