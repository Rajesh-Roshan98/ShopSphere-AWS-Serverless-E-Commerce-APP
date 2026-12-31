import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  Package,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const navigate = useNavigate();
  const { totalItems, setIsCartOpen } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navLinkClass = ({ isActive }) =>
    `px-3 py-1.5 text-sm font-medium transition-colors ${
      isActive
        ? "text-amber-600 font-semibold"
        : "text-stone-600 hover:text-stone-900"
    }`;

  const initials = (user?.name || user?.email || "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-30 w-full transition-all duration-300 ${
        scrolled
          ? "border-b border-stone-200 bg-white/95 shadow-xs backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="flex h-16 w-full items-center justify-between px-4 sm:px-8 lg:px-12">
        <Link to="/" className="flex items-center gap-2.5">
          <img
            src="/shopsphere-logo.jpg"
            alt="ShopSphere"
            className="h-9 w-9 rounded-xl object-cover shadow-sm"
          />
          <div className="flex flex-col">
            <span className="text-lg font-extrabold tracking-tight text-stone-900 leading-none">
              ShopSphere
            </span>
            <span className="text-[11px] font-medium text-stone-500">
              Modern Essentials
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/orders" className={navLinkClass}>
            My Orders
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        <div className="flex items-center gap-2.5">
          {isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setAccountMenuOpen((open) => !open)}
                className="flex items-center gap-2 rounded-full border border-stone-200 bg-white py-1 pl-1 pr-2.5 text-xs font-semibold text-stone-800 shadow-xs transition hover:border-amber-300 cursor-pointer"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-stone-900 text-[11px] font-bold text-amber-400">
                  {initials}
                </span>
                <span className="hidden max-w-24 truncate sm:inline">
                  {user?.name || "Account"}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-stone-400" />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl">
                  <div className="border-b border-stone-100 bg-stone-50 px-4 py-3">
                    <p className="truncate text-sm font-bold text-stone-900">
                      {user?.name || "ShopSphere User"}
                    </p>
                    <p className="truncate text-xs text-stone-500">{user?.email}</p>
                  </div>
                  <div className="p-1.5">
                    <Link
                      to="/profile"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100"
                    >
                      <User className="h-4 w-4 text-amber-600" />
                      My Profile
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100"
                    >
                      <Package className="h-4 w-4 text-amber-600" />
                      My Orders
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setAccountMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100"
                    >
                      <Settings className="h-4 w-4 text-amber-600" />
                      Settings
                    </Link>
                  </div>
                  <div className="border-t border-stone-100 p-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        logout();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="px-3 py-2 text-sm font-semibold text-stone-700 transition hover:text-stone-950"
            >
              Sign In
            </Link>
          )}

          <button
            onClick={() => {
              if (!isAuthenticated) {
                navigate("/login");
              } else {
                setIsCartOpen(true);
              }
            }}
            className="relative flex items-center gap-2 rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-600 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            {totalItems > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1.5 text-xs font-bold text-stone-950">
                {totalItems}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 transition hover:bg-stone-100 md:hidden cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-stone-200 bg-white/95 px-4 py-3 shadow-md backdrop-blur-md md:hidden">
          <nav className="flex flex-col gap-1">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/orders" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              My Orders
            </NavLink>
            <NavLink to="/about" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkClass} onClick={() => setMobileMenuOpen(false)}>
              Contact
            </NavLink>
          </nav>
        </div>
      )}
    </header>
  );
}
