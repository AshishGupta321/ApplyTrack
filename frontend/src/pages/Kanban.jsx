import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { STATUSES, STATUS_STYLES } from '../utils/constants';
import { fmtDate } from '../utils/format';

export default function Kanban() {
  const [apps, setApps] = useState(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/applications', { params: { limit: 50 } })
      .then((res) => {
        setApps(res.data.applications);
        setTotal(res.data.pagination.total);
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  const move = async (id, status) => {
    const before = apps;
    setApps((prev) => prev.map((a) => (a._id === id ? { ...a, status } : a))); // instant feedback
    try {
      await api.patch(`/applications/${id}/status`, { status });
      toast.success(`Moved to ${status}`);
    } catch (err) {
      setApps(before); // roll back if the server rejected it
      toast.error(getErrorMessage(err));
    }
  };

  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center text-red-700">{error}</div>;
  if (!apps) return <div className="p-10 text-center text-slate-500">Loading board...</div>;

  if (apps.length === 0)
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <h2 className="text-lg font-semibold text-slate-700">Your board is empty</h2>
        <Link to="/applications/new" className="mt-3 inline-block text-sm text-indigo-600 hover:underline">Add your first application</Link>
      </div>
    );

  return (
    <div>
      {total > apps.length && (
        <p className="mb-3 text-sm text-slate-500">Showing your latest {apps.length} of {total} applications.</p>
      )}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STATUSES.map((status) => {
          const items = apps.filter((a) => a.status === status);
          return (
            <div key={status} className="w-72 shrink-0 rounded-xl bg-slate-100 p-3">
              <div className="mb-3 flex items-center justify-between">
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[status]}`}>{status}</span>
                <span className="text-sm text-slate-500">{items.length}</span>
              </div>
              <div className="space-y-2">
                {items.length === 0 && <p className="py-4 text-center text-xs text-slate-400">No applications</p>}
                {items.map((a) => (
                  <div key={a._id} className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
                    <Link to={`/applications/${a._id}`} className="block text-sm font-medium text-slate-800 hover:text-indigo-600">
                      {a.companyName}
                    </Link>
                    <div className="text-xs text-slate-500">{a.jobRole}</div>
                    <div className="mt-1 text-xs text-slate-400">{fmtDate(a.applicationDate)}</div>
                    <select
                      value={a.status}
                      onChange={(e) => move(a._id, e.target.value)}
                      className="mt-2 w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                      aria-label="Move to status"
                    >
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}