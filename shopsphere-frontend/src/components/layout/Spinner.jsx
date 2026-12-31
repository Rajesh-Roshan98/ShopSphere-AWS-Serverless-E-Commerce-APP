export default function Spinner({ label = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-stone-200 border-t-amber-600" />
      {label && <p className="text-xs font-medium text-slate-500">{label}</p>}
    </div>
  );
}
