import apiClient from "./apiClient";

export const fetchOrders = async () => apiClient.get("/orders");

export const fetchUserProfile = async () => apiClient.get("/profile");