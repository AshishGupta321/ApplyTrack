import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Pencil, Trash2, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { fmtDate, fmtDateTime } from '../utils/format';

function Row({ label, children }) {
  return (
    <div>
      <dt className="text-xs uppercase text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-sm text-slate-800">{children || '—'}</dd>
    </div>
  );
}

const ExternalLink = ({ href }) =>
  href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className="break-all text-indigo-600 hover:underline">
      {href}
    </a>
  ) : null;

export default function ApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/applications/${id}`)
      .then((res) => setApp(res.data.application))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  const remove = async () => {
    if (!window.confirm(`Delete "${app.jobRole}" at ${app.companyName}?`)) return;
    try {
      await api.delete(`/applications/${id}`);
      toast.success('Application deleted');
      navigate('/applications');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (error)
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
        {error}
        <div className="mt-3"><Link to="/applications" className="underline">Back to applications</Link></div>
      </div>
    );
  if (!app) return <div className="p-10 text-center text-slate-500">Loading...</div>;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link to="/applications" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-indigo-600">
        <ArrowLeft size={16} /> Back to applications
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <h2 className="text-xl font-semibold text-slate-800">{app.companyName}</h2>
          <p className="text-slate-600">{app.jobRole}</p>
          <div className="mt-2"><StatusBadge status={app.status} /></div>
        </div>
        <div className="flex gap-2">
          <Link to={`/applications/${id}/edit`} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50">
            <Pencil size={15} /> Edit
          </Link>
          <button onClick={remove} className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50">
            <Trash2 size={15} /> Delete
          </button>
        </div>
      </div>

      <dl className="grid gap-5 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-3">
        <Row label="Location">{app.location}</Row>
        <Row label="Work mode">{app.workMode}</Row>
        <Row label="Employment type">{app.employmentType}</Row>
        <Row label="Applied on">{fmtDate(app.applicationDate)}</Row>
        <Row label="Priority">{app.priority}</Row>
        <Row label="Follow-up date">{fmtDate(app.followUpDate)}</Row>
        <Row label="Company website">{app.companyWebsite && <ExternalLink href={app.companyWebsite} />}</Row>
        <Row label="Application URL">{app.applicationUrl && <ExternalLink href={app.applicationUrl} />}</Row>
        <Row label="Recruiter">{app.recruiterName}</Row>
        <Row label="Recruiter email">{app.recruiterEmail}</Row>
        <Row label="Interview">{app.interviewDate ? fmtDateTime(app.interviewDate) : ''}</Row>
        <Row label="Interview stage">{app.interviewStage}</Row>
        <Row label="Interview outcome">{app.interviewOutcome}</Row>
      </dl>

      {[
        ['Job description', app.jobDescription],
        ['Interview notes', app.interviewNotes],
        ['Personal notes', app.personalNotes],
      ].map(
        ([title, text]) =>
          text && (
            <section key={title} className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="mb-2 text-sm font-semibold text-slate-700">{title}</h3>
              <p className="whitespace-pre-wrap text-sm text-slate-600">{text}</p>
            </section>
          )
      )}
    </div>
  );
}