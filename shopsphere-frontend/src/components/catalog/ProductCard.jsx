import { Link } from "react-router-dom";
import { Tag, Package, ArrowRight } from "lucide-react";
import { useSettings } from "../../context/SettingsContext";

export default function ProductCard({ product }) {
  const { formatMoney } = useSettings();
  const lowStock = product.stock <= 10;

  return (
    <Link
      to={`/products/${product.productId}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
    >
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        <img
          src={
            product.imageUrl ||
            "https://placehold.co/900x600/f1f5f9/334155?text=Product"
          }
          alt={product.title}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src =
              "https://placehold.co/900x600/f1f5f9/334155?text=Product";
          }}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-800 shadow-xs backdrop-blur-xs">
          {product.category || "Product"}
        </span>
        {lowStock && (
          <span className="absolute right-3 top-3 rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
            Low Stock
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Tag className="h-3.5 w-3.5 text-indigo-500" />
          <span>{product.brand}</span>
        </div>

        <h3 className="mt-2 line-clamp-2 text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
          {product.title}
        </h3>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 mt-5">
          <div>
            <p className="text-lg font-extrabold text-slate-900">
              {formatMoney(product.price)}
            </p>
            <p className="flex items-center gap-1 text-xs text-slate-500">
              <Package className="h-3 w-3" /> {product.stock} in stock
            </p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition group-hover:bg-indigo-600 group-hover:text-white">
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}