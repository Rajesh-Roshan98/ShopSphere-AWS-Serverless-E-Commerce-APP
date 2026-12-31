import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_GATEWAY_URL || "";

export const getCurrentUserId = () => {
  let userId = localStorage.getItem("shopsphere_user_id");
  if (!userId) {
    userId = "user-demo-01";
    localStorage.setItem("shopsphere_user_id", userId);
  }
  return userId;
};

export const setCurrentUserId = (newUserId) => {
  localStorage.setItem("shopsphere_user_id", newUserId);
};

export const isApiConfigured = () =>
  Boolean(API_BASE_URL && !API_BASE_URL.includes("your-api-id"));

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    "Content-Type": "application/json",
  },
});

// UPDATED: Send Cognito JWT if logged in, otherwise fall back to x-user-id
apiClient.interceptors.request.use((config) => {
  if (!isApiConfigured()) {
    return Promise.reject(
      new Error("VITE_API_GATEWAY_URL is not configured in .env")
    );
  }

  const token = sessionStorage.getItem("shopsphere_id_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else if (import.meta.env.DEV) {
    config.headers["x-user-id"] = getCurrentUserId();
  }
  return config;
});

// Unwrap Lambda { success, data } envelope cleanly
apiClient.interceptors.response.use(
  (response) => response.data?.data ?? response.data,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem("shopsphere_id_token");
      sessionStorage.removeItem("shopsphere_access_token");
      sessionStorage.removeItem("shopsphere_user_email");
      if (typeof window !== "undefined" && window.location.pathname !== "/login") {
        window.dispatchEvent(new Event("shopsphere:unauthorized"));
      }
    }

    const message =
      error.response?.data?.error?.message ||
      error.message ||
      "Unable to reach shopsphere API";
    return Promise.reject(new Error(message));
  }
);

export default apiClient;