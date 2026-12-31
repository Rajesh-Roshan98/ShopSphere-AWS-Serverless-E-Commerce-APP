import { Link } from "react-router-dom";
import { Home } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 py-12 text-center">
      <p className="text-6xl font-extrabold text-amber-600">404</p>
      <h1 className="mt-3 text-2xl font-extrabold text-stone-900">
        Page not found
      </h1>
      <p className="mt-2 text-sm text-stone-500">
        The page you are looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-600"
      >
        <Home className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
  );
}
