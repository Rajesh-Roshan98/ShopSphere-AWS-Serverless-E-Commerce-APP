import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LogIn, Sparkles, Truck, ShieldCheck, RotateCcw, ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError("");
      await login({ email, password });
      navigate("/");
    } catch (err) {
      setError(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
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
            Welcome back to effortless shopping.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Track your orders, manage saved items, and breeze through checkout with your
            ShopSphere account.
          </p>

          <div className="mt-8 space-y-3 text-sm text-slate-200">
            <div className="flex items-center gap-3">
              <Truck className="h-4 w-4 text-indigo-300" />
              <span>Free express shipping on orders over $50</span>
            </div>
            <div className="flex items-center gap-3">
              <RotateCcw className="h-4 w-4 text-emerald-300" />
              <span>30-day hassle-free returns</span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 text-violet-300" />
              <span>Private, encrypted checkout</span>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-slate-400">
          Trusted by thousands of happy shoppers worldwide.
        </p>
      </div>

      {/* Form Panel */}
      <div className="flex items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50/40 to-violet-50/40 px-4 py-12 sm:px-8">
        <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 shadow-lg shadow-slate-200/60">
          <div className="mb-6 text-center">
            <img
              src="/shopsphere-logo.jpg"
              alt="ShopSphere"
              className="mx-auto h-11 w-11 rounded-xl object-cover shadow-sm"
            />
            <h1 className="mt-3 text-2xl font-extrabold text-slate-900">Sign in to ShopSphere</h1>
            <p className="mt-1 text-xs text-slate-500">Access your orders, cart, and profile</p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-indigo-600 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-1">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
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
              <LogIn className="h-4 w-4" />
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-600">
            New to ShopSphere?{" "}
            <Link to="/register" className="font-semibold text-indigo-600 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
