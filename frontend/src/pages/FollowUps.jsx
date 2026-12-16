import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BellRing, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { fmtDate, todayLocal } from '../utils/format';

const CLOSED = ['Offer', 'Rejected', 'Withdrawn'];

function Section({ title, tone, items, today, onDone }) {
  return (
    <section>
      <h2 className={`mb-3 text-sm font-semibold uppercase ${tone}`}>{title} ({items.length})</h2>
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-400">Nothing here</p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {items.map((a) => {
            const date = a.followUpDate.slice(0, 10);
            const days = Math.round((new Date(today) - new Date(date)) / 86400000);
            return (
              <li key={a._id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div>
                  <Link to={`/applications/${a._id}`} className="font-medium text-slate-800 hover:text-indigo-600">{a.companyName}</Link>
                  <div className="text-sm text-slate-500">{a.jobRole}</div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right text-sm">
                    <div className={days > 0 ? 'font-medium text-red-600' : 'text-slate-700'}>{fmtDate(a.followUpDate)}</div>
                    <div className="text-xs text-slate-400">
                      {days > 0 ? `${days} day${days === 1 ? '' : 's'} overdue` : days === 0 ? 'Due today' : `In ${-days} day${days === -1 ? '' : 's'}`}
                    </div>
                  </div>
                  <button
                    onClick={() => onDone(a._id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50"
                  >
                    <Check size={14} /> Mark done
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default function FollowUps() {
  const [apps, setApps] = useState(null);
  const [error, setError] = useState('');
  const [showClosed, setShowClosed] = useState(false);

  useEffect(() => {
    api
      .get('/applications', { params: { sort: 'followup', limit: 50 } })
      .then((res) => setApps(res.data.applications))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  const markDone = async (id) => {
    try {
      await api.put(`/applications/${id}`, { followUpDate: '' }); // clears the date
      setApps((prev) => prev.filter((a) => a._id !== id));
      toast.success('Follow-up cleared');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center text-red-700">{error}</div>;
  if (!apps) return <div className="p-10 text-center text-slate-500">Loading follow-ups...</div>;

  const today = todayLocal();
  const visible = apps.filter((a) => showClosed || !CLOSED.includes(a.status));
  const overdue = visible.filter((a) => a.followUpDate.slice(0, 10) < today);
  const upcoming = visible.filter((a) => a.followUpDate.slice(0, 10) >= today);

  if (apps.length === 0)
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <BellRing className="mx-auto text-slate-400" size={36} />
        <h2 className="mt-3 text-lg font-semibold text-slate-700">No follow-ups set</h2>
        <p className="mt-1 text-sm text-slate-500">Add a follow-up date to an application and it will show up here.</p>
      </div>
    );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <label className="flex items-center gap-2 text-sm text-slate-600">
        <input type="checkbox" checked={showClosed} onChange={(e) => setShowClosed(e.target.checked)} />
        Also show closed applications (offer, rejected, withdrawn)
      </label>
      <Section title="Overdue" tone="text-red-600" items={overdue} today={today} onDone={markDone} />
      <Section title="Upcoming" tone="text-slate-500" items={upcoming} today={today} onDone={markDone} />
    </div>
  );
}