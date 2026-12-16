export default function Placeholder({ title }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
      <h2 className="text-lg font-semibold text-slate-700">{title}</h2>
      <p className="mt-1 text-sm">This page is coming next.</p>
    </div>
  );
}