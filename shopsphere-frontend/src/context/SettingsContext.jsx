import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { fetchSettings, updateSettings as saveSettingsApi } from "../api/orderApi";
import { useAuth } from "./AuthContext";

const DEFAULT_SETTINGS = {
  orderUpdates: true,
  shippingAlerts: true,
  priceDrops: true,
  emailPromotions: false,
  currency: "INR",
  language: "en-IN",
  timezone: "Asia/Kolkata",
};

const EXCHANGE_RATES = {
  INR: 1,
  USD: 0.012,
  EUR: 0.011,
  GBP: 0.0095,
};

const SettingsContext = createContext(null);

const loadLocal = () => {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem("shopsphere_settings") || "{}") };
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const SettingsProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [settings, setSettings] = useState(loadLocal);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    fetchSettings()
      .then((data) => {
        if (!active || !data) return;
        const merged = { ...DEFAULT_SETTINGS, ...data };
        setSettings(merged);
        localStorage.setItem("shopsphere_settings", JSON.stringify(merged));
      })
      .catch(() => {
        // Keep localStorage settings if backend table isn't migrated yet
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const saveSettings = useCallback(
    async (next) => {
      const merged = { ...DEFAULT_SETTINGS, ...next };
      setSettings(merged);
      localStorage.setItem("shopsphere_settings", JSON.stringify(merged));
      if (isAuthenticated) {
        await saveSettingsApi(merged);
      }
      return merged;
    },
    [isAuthenticated]
  );

  const formatMoney = useCallback(
    (inrAmount) => {
      const base = Number(inrAmount);
      if (!Number.isFinite(base)) return "—";
      const currency = settings.currency || "INR";
      const rate = EXCHANGE_RATES[currency] || 1;
      const converted = base * rate;
      return new Intl.NumberFormat(settings.language || "en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: currency === "INR" ? 0 : 2,
      }).format(converted);
    },
    [settings.currency, settings.language]
  );

  return (
    <SettingsContext.Provider value={{ settings, saveSettings, formatMoney }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
