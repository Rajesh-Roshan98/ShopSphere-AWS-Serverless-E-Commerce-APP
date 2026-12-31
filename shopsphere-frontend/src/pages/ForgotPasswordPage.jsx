import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { KeyRound, ArrowLeft, ShieldCheck, CheckCircle2 } from "lucide-react";
import { forgotPassword, confirmForgotPassword } from "../api/authApi";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleRequestCode = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError("");
      await forgotPassword({ email });
      setMessage("Verification code sent to your email.");
      setStep(2);
    } catch (err) {
      setError(err.message || "Failed to send reset code");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError("");
      await confirmForgotPassword({ email, code, newPassword });
      navigate("/login");
    } catch (err) {
      setError(err.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-stone-950 via-stone-900 to-amber-950 px-4 py-10">
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-amber-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-stone-700/30 blur-3xl" />

      <button
        type="button"
        onClick={() => navigate(-1)}
        className="absolute left-6 top-6 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-stone-200 backdrop-blur-sm transition hover:bg-white/20 cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back
      </button>

      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-white shadow-2xl">
        {/* Progress Header */}
        <div className="bg-stone-50 px-8 pb-6 pt-8 text-center border-b border-stone-200">
          <img
            src="/shopsphere-logo.jpg"
            alt="ShopSphere"
            className="mx-auto h-12 w-12 rounded-2xl object-cover shadow-sm"
          />
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Step {step} of 2
          </div>
          <h1 className="mt-3 text-2xl font-extrabold text-stone-900">
            {step === 1 ? "Reset Your Password" : "Set New Password"}
          </h1>
          <p className="mt-1 text-xs text-stone-500">
            {step === 1
              ? "We will email you a one-time verification code."
              : `Enter the 6-digit code sent to ${email}`}
          </p>
        </div>

        <div className="p-8">
          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {message}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleRequestCode} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Registered Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 py-3 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:opacity-50 cursor-pointer"
              >
                <KeyRound className="h-4 w-4" />
                {loading ? "Sending code..." : "Send Verification Code"}
              </button>

              <p className="pt-2 text-center text-xs text-stone-600">
                Remembered your password?{" "}
                <Link to="/login" className="font-semibold text-amber-700 hover:underline">
                  Back to Sign In
                </Link>
              </p>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  Verification Code (OTP)
                </label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="123456"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-center text-lg tracking-widest outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 chars, upper, lower & number"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-500"
                />
                <p className="mt-1.5 text-[11px] text-stone-500">
                  Use at least 8 characters with uppercase, lowercase, and a number.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 py-3 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:opacity-50 cursor-pointer"
              >
                <KeyRound className="h-4 w-4" />
                {loading ? "Updating password..." : "Update Password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
