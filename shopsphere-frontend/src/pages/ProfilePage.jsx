import { useState } from "react";
import { Link } from "react-router-dom";
import {
  User, Mail, ShieldCheck, Copy, Check, KeyRound,
  ShoppingBag, Clock, Fingerprint, Save,
} from "lucide-react";
import { getCurrentUserId, setCurrentUserId } from "../api/apiClient";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

export default function ProfilePage() {
  const { user } = useAuth();
  const { refreshCart, cartItems = [] } = useCart();
  const [userIdInput, setUserIdInput] = useState(getCurrentUserId());
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  const displayName = user?.name || "ShopSphere Member";
  const displayEmail = user?.email || "Not signed in";
  const userSub = user?.sub || getCurrentUserId();
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const sessionExpiry = user?.exp
    ? new Date(user.exp * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "—";

  const handleCopySub = () => {
    navigator.clipboard.writeText(userSub);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleSwitchUser = (e) => {
    e.preventDefault();
    if (!userIdInput.trim()) return;
    setCurrentUserId(userIdInput.trim());
    refreshCart();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Account Profile</h1>
        <p className="text-sm text-slate-500">Manage your Amazon Cognito identity and session details.</p>
      </div>

      {/* Identity Hero Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="h-20 bg-gradient-to-r from-indigo-600 via-violet-600 to-slate-900" />
        <div className="px-6 pb-6">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="flex h-18 w-18 items-center justify-center rounded-2xl border-4 border-white bg-indigo-600 text-xl font-bold text-white shadow-sm">
                {initials}
              </div>
              <div className="pt-12 pb-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900">{displayName}</h2>
                  {user?.emailVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      <ShieldCheck className="h-3 w-3" /> Verified
                    </span>
                  )}
                </div>
                <p className="flex items-center gap-1.5 text-sm text-slate-500">
                  <Mail className="h-3.5 w-3.5" /> {displayEmail}
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <Link
                to="/orders"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-600 transition"
              >
                <ShoppingBag className="h-3.5 w-3.5" /> View Orders
              </Link>
            </div>
          </div>

          {/* Stats / Metadata Grid */}
          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Fingerprint className="h-3.5 w-3.5 text-indigo-500" /> Cognito User ID (sub)
              </p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <code className="truncate text-xs font-semibold text-slate-800">{userSub}</code>
                <button
                  type="button"
                  onClick={handleCopySub}
                  className="text-slate-400 hover:text-indigo-600 cursor-pointer"
                  title="Copy User ID"
                >
                  {copiedId ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Clock className="h-3.5 w-3.5 text-indigo-500" /> Session Token Expires
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-800">{sessionExpiry}</p>
            </div>

            <div className="rounded-xl bg-slate-50 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <ShoppingBag className="h-3.5 w-3.5 text-indigo-500" /> Items in Cart
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-800">{cartItems.length} item(s)</p>
            </div>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSwitchUser}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <KeyRound className="h-4 w-4 text-indigo-600" /> Active `x-user-id` Header
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Useful for testing DynamoDB Cart & RDS MySQL Orders across different users before
          adding Amazon Cognito authentication.
        </p>

        <div className="mt-4 flex gap-3">
          <input
            type="text"
            value={userIdInput}
            onChange={(e) => setUserIdInput(e.target.value)}
            className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 cursor-pointer"
          >
            <Save className="h-4 w-4" /> Apply
          </button>
        </div>

        {savedNotice && (
          <p className="mt-2 text-xs font-semibold text-emerald-600">
            Switched active user ID to {userIdInput}
          </p>
        )}
      </form>
    </div>
  );
}