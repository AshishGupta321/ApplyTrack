import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { INTERVIEW_OUTCOMES } from '../utils/constants';
import { fmtDateTime } from '../utils/format';

function InterviewCard({ app, onOutcome }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <Link to={`/applications/${app._id}`} className="font-medium text-slate-800 hover:text-indigo-600">
            {app.companyName}
          </Link>
          <div className="text-sm text-slate-500">{app.jobRole}</div>
        </div>
        <StatusBadge status={app.status} />
      </div>

      <div className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
        <div>
          <div className="text-xs uppercase text-slate-400">When</div>
          {fmtDateTime(app.interviewDate)}
        </div>
        <div>
          <div className="text-xs uppercase text-slate-400">Stage</div>
          {app.interviewStage || '—'}
        </div>
        <div>
          <div className="text-xs uppercase text-slate-400">Outcome</div>
          <select
            value={app.interviewOutcome || ''}
            onChange={(e) => onOutcome(app._id, e.target.value)}
            className="mt-0.5 rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm"
          >
            <option value="">Not set</option>
            {INTERVIEW_OUTCOMES.map((o) => <option key={o}>{o}</option>)}
          </select>
        </div>
      </div>

      {app.interviewNotes && <p className="mt-3 line-clamp-2 text-sm text-slate-600">{app.interviewNotes}</p>}
      <div className="mt-3 text-right">
        <Link to={`/applications/${app._id}/edit`} className="text-sm text-indigo-600 hover:underline">
          Update interview details
        </Link>
      </div>
    </div>
  );
}

export default function Interviews() {
  const [apps, setApps] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/applications', { params: { sort: 'interview', limit: 50 } })
      .then((res) => setApps(res.data.applications))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  const setOutcome = async (id, interviewOutcome) => {
    try {
      const { data } = await api.put(`/applications/${id}`, { interviewOutcome });
      setApps((prev) => prev.map((a) => (a._id === id ? data.application : a)));
      toast.success('Outcome updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center text-red-700">{error}</div>;
  if (!apps) return <div className="p-10 text-center text-slate-500">Loading interviews...</div>;

  if (apps.length === 0)
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <CalendarClock className="mx-auto text-slate-400" size={36} />
        <h2 className="mt-3 text-lg font-semibold text-slate-700">No interviews scheduled</h2>
        <p className="mt-1 text-sm text-slate-500">
          Open an application and set an interview date to see it here.
        </p>
        <Link to="/applications" className="mt-4 inline-block text-sm text-indigo-600 hover:underline">Go to applications</Link>
      </div>
    );

// eslint-disable-next-line react-hooks/purity
const now = Date.now();  const upcoming = apps.filter((a) => new Date(a.interviewDate) >= now);
  const past = apps.filter((a) => new Date(a.interviewDate) < now).reverse(); // most recent first

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase text-slate-500">Upcoming ({upcoming.length})</h2>
        {upcoming.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-400">No upcoming interviews</p>
        ) : (
          <div className="space-y-3">
            {upcoming.map((a) => <InterviewCard key={a._id} app={a} onOutcome={setOutcome} />)}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase text-slate-500">Past ({past.length})</h2>
        {past.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-400">No past interviews</p>
        ) : (
          <div className="space-y-3">
            {past.map((a) => <InterviewCard key={a._id} app={a} onOutcome={setOutcome} />)}
          </div>
        )}
      </section>
    </div>
  );
}