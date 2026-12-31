import { Link } from "react-router-dom";
import { Sparkles, Mail, ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto w-full border-t border-stone-200 bg-stone-950 text-stone-300">
      <div className="grid w-full grid-cols-1 gap-10 px-4 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:px-12">
        <div>
          <Link to="/" className="flex items-center gap-2.5 text-white">
            <img
              src="/shopsphere-logo.jpg"
              alt="ShopSphere"
              className="h-9 w-9 rounded-xl object-cover"
            />
            <span className="text-lg font-extrabold tracking-tight">ShopSphere</span>
          </Link>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Thoughtfully curated electronics, fashion, accessories, and home essentials
            delivered straight to your door.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold text-white">Shop</h3>
          <ul className="mt-3 space-y-2 text-xs text-slate-400">
            <li><Link to="/" className="transition hover:text-white">All Products</Link></li>
            <li><Link to="/orders" className="transition hover:text-white">Track Orders</Link></li>
            <li><Link to="/checkout" className="transition hover:text-white">Checkout</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold text-white">Company</h3>
          <ul className="mt-3 space-y-2 text-xs text-slate-400">
            <li><Link to="/about" className="transition hover:text-white">About Us</Link></li>
            <li><Link to="/contact" className="transition hover:text-white">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold text-white">Support</h3>
          <ul className="mt-3 space-y-2 text-xs text-slate-400">
            <li className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-indigo-400" />
              support@shopsphere.store
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              30-Day Money-Back Guarantee
            </li>
          </ul>
        </div>
      </div>

      <div className="flex w-full flex-col items-center justify-between gap-2 border-t border-slate-800 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-8 lg:px-12">
        <p>&copy; {new Date().getFullYear()} ShopSphere. All rights reserved.</p>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/privacy" className="transition hover:text-white">Privacy Policy</Link>
          <span>&middot;</span>
          <Link to="/terms" className="transition hover:text-white">Terms of Service</Link>
          <span>&middot;</span>
          <Link to="/shipping" className="transition hover:text-white">Shipping Info</Link>
        </div>
      </div>
    </footer>
  );
}
