import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, KeyRound, CheckCircle2, ShieldCheck } from "lucide-react";
import { changePassword } from "../api/authApi";

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (newPassword === currentPassword) {
      setError("New password must be different from your current password.");
      return;
    }

    try {
      setLoading(true);
      await changePassword({ currentPassword, newPassword });
      setSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message || "Failed to update password. Please verify your current password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-stone-50 pb-16">
      <section className="w-full border-b border-stone-200 bg-gradient-to-br from-stone-100 via-amber-50/40 to-stone-50 px-4 py-12 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-3xl">
          <Link
            to="/settings"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 transition hover:text-amber-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Settings
          </Link>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
            Change Password
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Update your account password to keep your ShopSphere account protected.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-8">
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="mb-6 flex items-center justify-between border-b border-stone-100 pb-4">
            <div className="flex items-center gap-2.5 text-stone-900">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold">Password Security</h2>
                <p className="text-xs text-stone-500">
                  Minimum 8 characters with uppercase, lowercase, and a number.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowPasswords((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-600 transition hover:bg-stone-50 cursor-pointer"
            >
              {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showPasswords ? "Hide" : "Show"}
            </button>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Your password has been updated successfully.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Current Password
              </label>
              <input
                type={showPasswords ? "text" : "password"}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                New Password
              </label>
              <input
                type={showPasswords ? "text" : "password"}
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 chars, upper, lower & number"
                className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Confirm New Password
              </label>
              <input
                type={showPasswords ? "text" : "password"}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-7 py-3 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:opacity-50 cursor-pointer"
              >
                <KeyRound className="h-4 w-4" />
                {loading ? "Updating password..." : "Update Password"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
