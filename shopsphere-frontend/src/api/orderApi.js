import apiClient from "./apiClient";

export const fetchOrders = async () => apiClient.get("/orders");

export const fetchUserProfile = async () => apiClient.get("/profile");

export const submitContactMessage = async ({ name, email, subject, message }) =>
  apiClient.post("/contact", { name, email, subject, message });

export const fetchSettings = async () => apiClient.get("/settings");

export const updateSettings = async (settings) =>
  apiClient.put("/settings", settings);