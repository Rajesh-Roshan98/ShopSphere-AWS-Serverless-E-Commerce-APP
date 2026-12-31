import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  UserPlus,
  CheckCircle2,
  Sparkles,
  Truck,
  ShieldCheck,
  Gift,
  ArrowLeft,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { resendConfirmationCode } from "../api/authApi";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, confirmRegistration } = useAuth();

  const [step, setStep] = useState("REGISTER"); // REGISTER | VERIFY
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError("");
      await register({ fullName, email, password });
      setStep("VERIFY");
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError("");
      await confirmRegistration({ email, code });
      navigate("/login");
    } catch (err) {
      setError(err.message || "Invalid verification code");
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    try {
      setResending(true);
      setError("");
      setInfo("");
      await resendConfirmationCode({ email });
      setInfo("A new verification code has been sent to your email.");
    } catch (err) {
      setError(err.message || "Failed to resend verification code");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="grid min-h-screen w-full grid-cols-1 lg:h-screen lg:grid-cols-2 lg:overflow-hidden">
      {/* Decorative Brand Panel */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-stone-950 via-stone-900 to-amber-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-amber-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-stone-700/30 blur-3xl" />

        <div className="relative flex flex-col gap-6">
          <Link
            to="/"
            className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-stone-300 transition hover:text-amber-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
          <div className="flex items-center gap-2.5">
            <img
              src="/shopsphere-logo.jpg"
              alt="ShopSphere"
              className="h-10 w-10 rounded-xl object-cover shadow-sm"
            />
            <span className="text-xl font-extrabold tracking-tight">ShopSphere</span>
          </div>
        </div>

        <div className="relative max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            Create your account in seconds.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Unlock faster checkout, real-time order tracking, and exclusive member offers.
          </p>

          <div className="mt-8 space-y-3 text-sm text-slate-200">
            <div className="flex items-center gap-3">
              <Gift className="h-4 w-4 text-amber-300" />
              <span>Early access to seasonal drops</span>
            </div>
            <div className="flex items-center gap-3">
              <Truck className="h-4 w-4 text-indigo-300" />
              <span>Express delivery &amp; live tracking</span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              <span>Safe and private shopping experience</span>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-slate-400">
          Your information is always kept confidential.
        </p>
      </div>

      {/* Form Panel */}
      <div className="flex items-center justify-center bg-gradient-to-br from-slate-50 via-violet-50/40 to-indigo-50/40 px-4 py-12 sm:px-8">
        <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 shadow-lg shadow-slate-200/60">
          <div className="mb-6 text-center">
            <img
              src="/shopsphere-logo.jpg"
              alt="ShopSphere"
              className="mx-auto h-11 w-11 rounded-xl object-cover shadow-sm"
            />
            <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
              {step === "REGISTER" ? "Create Account" : "Verify Your Email"}
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              {step === "REGISTER"
                ? "Join ShopSphere for faster checkout"
                : `Enter the 6-digit code sent to ${email}`}
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {step === "REGISTER" ? (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Password</label>
                <div className="relative mt-1">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 chars, upper, lower & number"
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-3.5 pr-10 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 py-3 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:opacity-50 cursor-pointer"
              >
                <UserPlus className="h-4 w-4" />
                {loading ? "Creating account..." : "Sign Up"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Verification Code</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="123456"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-center text-lg tracking-widest outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                {loading ? "Verifying..." : "Confirm & Continue to Login"}
              </button>

              {info && (
                <p className="text-center text-xs font-medium text-emerald-700">{info}</p>
              )}

              <button
                type="button"
                disabled={resending}
                onClick={handleResendCode}
                className="w-full text-center text-xs font-semibold text-amber-700 hover:underline disabled:opacity-50 cursor-pointer"
              >
                {resending ? "Resending code..." : "Resend verification code"}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-xs text-slate-600">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
