export function StatusMessage({ title, message, tone = "default" }) {
  const toneClasses = {
    default: "border-slate-200 bg-slate-50 text-slate-700",
    error: "border-rose-200 bg-rose-50 text-rose-700",
    success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  };

  return (
    <div className={`rounded-2xl border px-4 py-3 ${toneClasses[tone]}`}>
      <p className="text-sm font-semibold">{title}</p>
      {message ? <p className="mt-1 text-sm">{message}</p> : null}
    </div>
  );
}
