import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Send, CalendarCheck, Trophy, XCircle, Plus } from 'lucide-react';
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line,
} from 'recharts';
import api, { getErrorMessage } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { fmtDate, fmtDateTime } from '../utils/format';

const STATUS_COLORS = {
  Wishlist: '#94a3b8', Applied: '#3b82f6', Assessment: '#f59e0b', Interview: '#8b5cf6',
  Offer: '#22c55e', Rejected: '#ef4444', Withdrawn: '#9ca3af',
};

function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4">
      <span className={`flex h-11 w-11 items-center justify-center rounded-lg ${tone}`}>
        <Icon size={20} />
      </span>
      <div>
        <div className="text-2xl font-semibold text-slate-800">{value}</div>
        <div className="text-sm text-slate-500">{label}</div>
      </div>
    </div>
  );
}

function Panel({ title, children, className = '' }) {
  return (
    <section className={`rounded-xl border border-slate-200 bg-white p-5 ${className}`}>
      <h2 className="mb-3 text-sm font-semibold text-slate-700">{title}</h2>
      {children}
    </section>
  );
}

function AppList({ items, empty, right }) {
  if (!items.length) return <p className="py-6 text-center text-sm text-slate-400">{empty}</p>;
  return (
    <ul className="divide-y divide-slate-100">
      {items.map((a) => (
        <li key={a._id}>
          <Link to={`/applications/${a._id}`} className="flex items-center justify-between gap-3 rounded-lg px-2 py-2 hover:bg-slate-50">
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-slate-800">{a.companyName}</div>
              <div className="truncate text-xs text-slate-500">{a.jobRole}</div>
            </div>
            <div className="shrink-0 text-right text-xs">{right(a)}</div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

useEffect(() => {
  const mediaQuery = window.matchMedia('(max-width: 480px)');

  const updateMobile = () => setIsMobile(mediaQuery.matches);

  updateMobile();
  mediaQuery.addEventListener('change', updateMobile);

  return () => mediaQuery.removeEventListener('change', updateMobile);
}, []);

  useEffect(() => {
    let ignore = false;
    
    api
      .get('/dashboard/stats')
      .then((res) => !ignore && setStats(res.data.stats))
      .catch((err) => !ignore && setError(getErrorMessage(err)));
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  if (error)
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
        {error}
<button
  onClick={() => {
    setError('');
    setStats(null);
    setReloadKey((key) => key + 1);
  }}
  className="ml-3 underline"
>
  Try again
</button>      </div>
    );

  if (!stats) return <div className="p-10 text-center text-slate-500">Loading dashboard...</div>;

  if (stats.total === 0)
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <Briefcase className="mx-auto text-slate-400" size={36} />
        <h2 className="mt-3 text-lg font-semibold text-slate-700">Your dashboard is empty</h2>
        <p className="mt-1 text-sm text-slate-500">Add your first application and your stats will appear here.</p>
        <Link
          to="/applications/new"
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus size={16} /> Add Application
        </Link>
      </div>
    );

  const entries = Object.entries(stats.byStatus);
  const pieData = entries.filter(([, n]) => n > 0).map(([name, value]) => ({ name, value }));
  const barData = entries.map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total applications" value={stats.total} icon={Briefcase} tone="bg-indigo-50 text-indigo-600" />
        <StatCard label="Applied" value={stats.applied} icon={Send} tone="bg-blue-50 text-blue-600" />
        <StatCard label="Interviews" value={stats.interviews} icon={CalendarCheck} tone="bg-purple-50 text-purple-600" />
        <StatCard label="Offers" value={stats.offers} icon={Trophy} tone="bg-green-50 text-green-600" />
        <StatCard label="Rejected" value={stats.rejected} icon={XCircle} tone="bg-red-50 text-red-600" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Status distribution">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                  {pieData.map((d) => <Cell key={d.name} fill={STATUS_COLORS[d.name]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Applications by status">
  <div className="h-64">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={barData}
        margin={{
          top: 5,
          right: 10,
          left: -15,
          bottom: isMobile ? 25 : 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" vertical={false} />

        <XAxis
          dataKey="name"
          interval={0}
          angle={isMobile ? -35 : 0}
          textAnchor={isMobile ? 'end' : 'middle'}
          height={isMobile ? 65 : 30}
          tick={{ fontSize: isMobile ? 9 : 11 }}
          tickMargin={8}
        />

        <YAxis
          allowDecimals={false}
          tick={{ fontSize: 11 }}
        />

        <Tooltip />

        <Bar dataKey="value" radius={[4, 4, 0, 0]}>
          {barData.map((d) => (
            <Cell key={d.name} fill={STATUS_COLORS[d.name]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </div>
</Panel>
        <Panel title="Applications per month (last 6 months)" className="lg:col-span-2">
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.monthly}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="count" name="Applications" stroke="#4f46e5" strokeWidth={2} dot />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Upcoming interviews">
          <AppList
            items={stats.upcomingInterviews}
            empty="No upcoming interviews"
            right={(a) => (
              <>
                <div className="font-medium text-purple-700">{fmtDateTime(a.interviewDate)}</div>
                <div className="text-slate-400">{a.interviewStage}</div>
              </>
            )}
          />
        </Panel>

        <Panel title="Follow-ups">
          {stats.overdueFollowUps.length > 0 && (
            <>
              <p className="text-xs font-semibold uppercase text-red-600">Overdue</p>
              <AppList
                items={stats.overdueFollowUps}
                empty=""
                right={(a) => <span className="font-medium text-red-600">{fmtDate(a.followUpDate)}</span>}
              />
            </>
          )}
          <p className="mt-2 text-xs font-semibold uppercase text-slate-500">Upcoming</p>
          <AppList
            items={stats.upcomingFollowUps}
            empty="No upcoming follow-ups"
            right={(a) => <span className="text-slate-600">{fmtDate(a.followUpDate)}</span>}
          />
        </Panel>

        <Panel title="Recent applications">
          <AppList
            items={stats.recent}
            empty="Nothing yet"
            right={(a) => (
              <>
                <StatusBadge status={a.status} />
                <div className="mt-1 text-slate-400">{fmtDate(a.applicationDate)}</div>
              </>
            )}
          />
        </Panel>
      </div>
    </div>
  );
}