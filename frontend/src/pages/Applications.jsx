import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Pencil, Trash2, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { STATUSES, EMPLOYMENT_TYPES, WORK_MODES, STATUS_STYLES } from '../utils/constants';
import { fmtDate } from '../utils/format';

const LIMIT = 10;
const emptyFilters = { search: '', status: '', employmentType: '', workMode: '', location: '', sort: 'newest' };
const inputClass =
  'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200';

export default function Applications() {
  const [filters, setFilters] = useState(emptyFilters); // what the user is typing
  const [query, setQuery] = useState(emptyFilters); // what we actually send (debounced)
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Wait 350ms after typing stops before querying the backend
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(filters);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [filters]);

  // Fetch from the backend whenever the query, page or reloadKey changes
  useEffect(() => {
    let ignore = false; // ignore answers from outdated requests
    const params = { page, limit: LIMIT };
    Object.entries(query).forEach(([k, v]) => {
      if (v.trim()) params[k] = v.trim(); // never send empty params (the backend rejects them)
    });

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError('');
    api
      .get('/applications', { params })
      .then((res) => {
        if (ignore) return;
        setApplications(res.data.applications);
        setPagination(res.data.pagination);
      })
      .catch((err) => !ignore && setError(getErrorMessage(err)))
      .finally(() => !ignore && setLoading(false));

    return () => {
      ignore = true;
    };
  }, [query, page, reloadKey]);

  const setFilter = (name) => (e) => setFilters((prev) => ({ ...prev, [name]: e.target.value }));
  const hasFilters = ['search', 'status', 'employmentType', 'workMode', 'location'].some((k) => query[k].trim());

  const changeStatus = async (id, status) => {
    try {
      const { data } = await api.patch(`/applications/${id}/status`, { status });
      setApplications((prev) => prev.map((a) => (a._id === id ? data.application : a)));
      toast.success(`Status changed to ${status}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const remove = async (app) => {
    if (!window.confirm(`Delete "${app.jobRole}" at ${app.companyName}?`)) return;
    try {
      await api.delete(`/applications/${app._id}`);
      toast.success('Application deleted');
      if (applications.length === 1 && page > 1) setPage((p) => p - 1);
      else setReloadKey((k) => k + 1);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search size={16} className="absolute left-3 top-3 text-slate-400" />
          <input
            className={`${inputClass} w-full pl-9`}
            placeholder="Search company or role..."
            value={filters.search}
            onChange={setFilter('search')}
          />
        </div>
        <select className={inputClass} value={filters.status} onChange={setFilter('status')}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className={inputClass} value={filters.employmentType} onChange={setFilter('employmentType')}>
          <option value="">All types</option>
          {EMPLOYMENT_TYPES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className={inputClass} value={filters.workMode} onChange={setFilter('workMode')}>
          <option value="">All work modes</option>
          {WORK_MODES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <input className={inputClass} placeholder="Location" value={filters.location} onChange={setFilter('location')} />
        <select className={inputClass} value={filters.sort} onChange={setFilter('sort')}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="interview">Upcoming interview</option>
        </select>
        <button
          onClick={() => setFilters(emptyFilters)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          Clear filters
        </button>
      </div>

      {/* Results */}
      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
          {error}
          <button onClick={() => setReloadKey((k) => k + 1)} className="ml-3 underline">Try again</button>
        </div>
      ) : loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">Loading applications...</div>
      ) : applications.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Briefcase className="mx-auto text-slate-400" size={36} />
          <h2 className="mt-3 text-lg font-semibold text-slate-700">
            {hasFilters ? 'No applications match your filters' : 'No applications yet'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {hasFilters ? 'Try clearing a filter or changing your search.' : 'Add your first application to start tracking.'}
          </p>
          {!hasFilters && (
            <Link
              to="/applications/new"
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Plus size={16} /> Add Application
            </Link>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Company / Role</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Applied</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((a) => (
                  <tr key={a._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link to={`/applications/${a._id}`} className="font-medium text-slate-800 hover:text-indigo-600">
                        {a.companyName}
                      </Link>
                      <div className="text-slate-500">{a.jobRole}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{a.employmentType || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {a.location || '—'}
                      {a.workMode && <div className="text-xs text-slate-400">{a.workMode}</div>}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{fmtDate(a.applicationDate)}</td>
                    <td className="px-4 py-3">
                      <select
                        value={a.status}
                        onChange={(e) => changeStatus(a._id, e.target.value)}
                        className={`cursor-pointer rounded-full border-0 px-2.5 py-1 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-300 ${STATUS_STYLES[a.status]}`}
                        aria-label="Change status"
                      >
                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Link to={`/applications/${a._id}/edit`} className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-indigo-600" aria-label="Edit">
                          <Pencil size={16} />
                        </Link>
                        <button onClick={() => remove(a)} className="rounded-md p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-600">
            <span>{pagination.total} application{pagination.total === 1 ? '' : 's'}</span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-40"
              >
                Previous
              </button>
              <span>Page {page} of {pagination.pages || 1}</span>
              <button
                disabled={page >= pagination.pages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}