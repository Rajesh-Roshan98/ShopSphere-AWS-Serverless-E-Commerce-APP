import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Bell,
  Globe,
  Shield,
  LogOut,
  KeyRound,
  AlertTriangle,
  MonitorSmartphone,
  Trash2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useSettings } from "../context/SettingsContext";
import { deleteUserAccount } from "../api/authApi";

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
        checked ? "bg-stone-900" : "bg-stone-300"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

const loadSavedSettings = () => {
  try {
    return JSON.parse(localStorage.getItem("shopsphere_settings") || "{}");
  } catch {
    return {};
  }
};

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { settings, saveSettings } = useSettings();

  const [orderUpdates, setOrderUpdates] = useState(settings.orderUpdates ?? true);
  const [shippingAlerts, setShippingAlerts] = useState(settings.shippingAlerts ?? true);
  const [emailPromotions, setEmailPromotions] = useState(settings.emailPromotions ?? false);
  const [priceDrops, setPriceDrops] = useState(settings.priceDrops ?? true);
  const [currency, setCurrency] = useState(settings.currency || "INR");
  const [language, setLanguage] = useState(settings.language || "en-IN");
  const [timezone, setTimezone] = useState(settings.timezone || "Asia/Kolkata");
  const [saving, setSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const browserLabel =
    typeof navigator !== "undefined"
      ? navigator.userAgent.includes("Edg")
        ? "Microsoft Edge"
        : navigator.userAgent.includes("Chrome")
        ? "Google Chrome"
        : navigator.userAgent.includes("Firefox")
        ? "Mozilla Firefox"
        : "Web Browser"
      : "Current Browser";

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await saveSettings({
        orderUpdates,
        shippingAlerts,
        emailPromotions,
        priceDrops,
        currency,
        language,
        timezone,
      });
      toast.success("Preferences synced to your account.");
    } catch {
      toast.error("Saved locally, but could not sync to server yet.");
    } finally {
      setSaving(false);
    }
  };

  const handleSignOutAll = async () => {
    await logout();
    toast.success("Signed out of all devices.");
    navigate("/login");
  };

  const handleDeleteAccount = async () => {
    try {
      setDeleting(true);
      await deleteUserAccount();
      await logout();
      toast.success("Your account has been permanently deleted.");
      navigate("/");
    } catch (err) {
      toast.error(err.message || "Failed to delete account.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="w-full bg-stone-50 pb-16">
      <section className="w-full border-b border-stone-200 bg-gradient-to-br from-stone-100 via-amber-50/40 to-stone-50 px-4 py-12 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
            Preferences
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
            Settings
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Customize notifications, regional settings, active sessions, and security.
          </p>
        </div>
      </section>

      <form onSubmit={handleSave} className="mx-auto max-w-5xl space-y-6 px-4 pt-10 sm:px-8">
        {/* Notifications */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center gap-2.5 text-stone-900">
            <Bell className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-bold">Notifications</h2>
          </div>
          <p className="mt-1 text-xs text-stone-500">
            Saved locally in this browser. Backend email preference sync can be added later.
          </p>

          <div className="mt-6 divide-y divide-stone-100">
            {[
              {
                label: "Order Confirmation & Updates",
                desc: "Receive receipts and order status changes",
                checked: orderUpdates,
                onChange: setOrderUpdates,
              },
              {
                label: "Shipping & Delivery Alerts",
                desc: "Get notified when your package ships or arrives",
                checked: shippingAlerts,
                onChange: setShippingAlerts,
              },
              {
                label: "Price Drop & Restock Alerts",
                desc: "Know when popular items go on sale",
                checked: priceDrops,
                onChange: setPriceDrops,
              },
              {
                label: "Promotions & New Arrivals",
                desc: "Seasonal offers and curated recommendations",
                checked: emailPromotions,
                onChange: setEmailPromotions,
              },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-4 py-4">
                <div>
                  <p className="text-sm font-semibold text-stone-900">{item.label}</p>
                  <p className="text-xs text-stone-500">{item.desc}</p>
                </div>
                <Toggle checked={item.checked} onChange={item.onChange} />
              </div>
            ))}
          </div>
        </div>

        {/* Region & Display */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center gap-2.5 text-stone-900">
            <Globe className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-bold">Region &amp; Display</h2>
          </div>
          <p className="mt-1 text-xs text-stone-500">
            Saved locally in this browser. Prices currently display in INR (₹).
          </p>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-stone-600">Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-amber-500"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-amber-500"
              >
                <option value="en-IN">English (India)</option>
                <option value="en-US">English (US)</option>
                <option value="en-GB">English (UK)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-600">Time Zone</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-amber-500"
              >
                <option value="Asia/Kolkata">IST (Asia/Kolkata)</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">EST (New York)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Active Sessions */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center gap-2.5 text-stone-900">
            <MonitorSmartphone className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-bold">Active Sessions</h2>
          </div>
          <p className="mt-1 text-xs text-stone-500">
            You can revoke access across all signed-in browsers and devices at any time.
          </p>

          <div className="mt-4 flex flex-col justify-between gap-4 rounded-xl border border-stone-200 bg-stone-50 p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-900 text-amber-400">
                <MonitorSmartphone className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-stone-900">
                  {browserLabel} <span className="ml-1.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">Current</span>
                </p>
                <p className="text-xs text-stone-500">
                  Signed in as {user?.email || "—"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSignOutAll}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 transition hover:bg-stone-100 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out of All Devices
            </button>
          </div>
        </div>

        {/* Security */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center gap-2.5 text-stone-900">
            <Shield className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-bold">Password &amp; Security</h2>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to="/change-password"
              className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-xs font-semibold text-stone-800 transition hover:border-amber-400"
            >
              <KeyRound className="h-3.5 w-3.5" />
              Change Password
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-stone-900 px-7 py-3 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:opacity-50 cursor-pointer"
          >
            {saving ? "Saving..." : "Save Preferences"}
          </button>
        </div>

        {/* Danger Zone: Delete Account */}
        <div className="rounded-2xl border border-red-200 bg-red-50/40 p-6 sm:p-8">
          <div className="flex items-center gap-2 text-red-700">
            <AlertTriangle className="h-5 w-5" />
            <h2 className="text-base font-bold">Danger Zone</h2>
          </div>
          <p className="mt-1 text-xs text-stone-600">
            Permanently delete your account. This action cannot be undone.
          </p>

          {!showDeleteConfirm ? (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-red-300 bg-white px-5 py-2.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Account
            </button>
          ) : (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteAccount}
                className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deleting ? "Deleting..." : "Confirm Delete Account"}
              </button>
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="rounded-full border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
