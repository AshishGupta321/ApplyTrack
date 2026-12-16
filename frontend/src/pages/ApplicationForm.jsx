import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { STATUSES, WORK_MODES, EMPLOYMENT_TYPES, PRIORITIES, INTERVIEW_OUTCOMES } from '../utils/constants';
import { todayLocal, toDateInput, toDateTimeInput } from '../utils/format';

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200';

const blank = {
  companyName: '', jobRole: '', jobDescription: '', companyWebsite: '', applicationUrl: '',
  location: '', workMode: '', employmentType: '', applicationDate: todayLocal(),
  status: 'Applied', priority: 'Medium', recruiterName: '', recruiterEmail: '',
  interviewDate: '', interviewStage: '', interviewOutcome: '', interviewNotes: '',
  followUpDate: '', personalNotes: '',
};

const opts = (list) => list.map((o) => <option key={o} value={o}>{o}</option>);

function Field({ label, error, required, className = '', children }) {
  return (
    <div className={className}>
      <label className="mb-1 block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="mb-4 text-base font-semibold text-slate-800">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export default function ApplicationForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  // Edit mode: load the existing application
  useEffect(() => {
    if (!isEdit) return;
    api
      .get(`/applications/${id}`)
      .then((res) => {
        const a = res.data.application;
        const loaded = Object.fromEntries(Object.keys(blank).map((k) => [k, a[k] ?? '']));
        setForm({
          ...loaded,
          applicationDate: toDateInput(a.applicationDate),
          followUpDate: toDateInput(a.followUpDate),
          interviewDate: toDateTimeInput(a.interviewDate),
        });
      })
      .catch((err) => {
        toast.error(getErrorMessage(err));
        navigate('/applications');
      })
      .finally(() => setLoading(false));
  }, [id, isEdit, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const bind = (name) => ({ name, value: form[name], onChange: handleChange, className: inputClass });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const found = {};
    if (!form.companyName.trim()) found.companyName = 'Company name is required';
    if (!form.jobRole.trim()) found.jobRole = 'Job role is required';
    if (Object.keys(found).length) {
      setErrors(found);
      return;
    }

    const payload = {
      ...form,
      interviewDate: form.interviewDate ? new Date(form.interviewDate).toISOString() : '',
    };

    setSaving(true);
    try {
      if (isEdit) await api.put(`/applications/${id}`, payload);
      else await api.post('/applications', payload);
      toast.success(isEdit ? 'Application updated' : 'Application added');
      navigate('/applications');
    } catch (err) {
      // Show backend validation messages next to the matching field
      const list = err.response?.data?.errors;
      if (Array.isArray(list)) {
        setErrors(Object.fromEntries(list.map((x) => [x.field, x.message])));
      }
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-10 text-center text-slate-500">Loading...</div>;

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-5">
      <Section title="Job details">
        <Field label="Company name" required error={errors.companyName}>
          <input {...bind('companyName')} placeholder="e.g. Google" />
        </Field>
        <Field label="Job role" required error={errors.jobRole}>
          <input {...bind('jobRole')} placeholder="e.g. Software Engineering Intern" />
        </Field>
        <Field label="Location" error={errors.location}>
          <input {...bind('location')} placeholder="e.g. Bengaluru" />
        </Field>
        <Field label="Work mode" error={errors.workMode}>
          <select {...bind('workMode')}><option value="">Select...</option>{opts(WORK_MODES)}</select>
        </Field>
        <Field label="Employment type" error={errors.employmentType}>
          <select {...bind('employmentType')}><option value="">Select...</option>{opts(EMPLOYMENT_TYPES)}</select>
        </Field>
        <Field label="Priority" error={errors.priority}>
          <select {...bind('priority')}>{opts(PRIORITIES)}</select>
        </Field>
        <Field label="Company website" error={errors.companyWebsite}>
          <input {...bind('companyWebsite')} placeholder="https://company.com" />
        </Field>
        <Field label="Job application URL" error={errors.applicationUrl}>
          <input {...bind('applicationUrl')} placeholder="https://company.com/careers/123" />
        </Field>
        <Field label="Job description" className="sm:col-span-2" error={errors.jobDescription}>
          <textarea {...bind('jobDescription')} rows={4} />
        </Field>
      </Section>

      <Section title="Application">
        <Field label="Application date" error={errors.applicationDate}>
          <input type="date" {...bind('applicationDate')} />
        </Field>
        <Field label="Status" error={errors.status}>
          <select {...bind('status')}>{opts(STATUSES)}</select>
        </Field>
      </Section>

      <Section title="Recruiter">
        <Field label="Recruiter name" error={errors.recruiterName}>
          <input {...bind('recruiterName')} />
        </Field>
        <Field label="Recruiter email" error={errors.recruiterEmail}>
          <input type="email" {...bind('recruiterEmail')} />
        </Field>
      </Section>

      <Section title="Interview & follow-up">
        <Field label="Interview date & time" error={errors.interviewDate}>
          <input type="datetime-local" {...bind('interviewDate')} />
        </Field>
        <Field label="Interview stage" error={errors.interviewStage}>
          <input {...bind('interviewStage')} placeholder="e.g. Technical round 1" />
        </Field>
        <Field label="Interview outcome" error={errors.interviewOutcome}>
          <select {...bind('interviewOutcome')}><option value="">Not set</option>{opts(INTERVIEW_OUTCOMES)}</select>
        </Field>
        <Field label="Follow-up date" error={errors.followUpDate}>
          <input type="date" {...bind('followUpDate')} />
        </Field>
        <Field label="Interview notes" className="sm:col-span-2" error={errors.interviewNotes}>
          <textarea {...bind('interviewNotes')} rows={3} />
        </Field>
      </Section>

      <Section title="Notes">
        <Field label="Personal notes" className="sm:col-span-2" error={errors.personalNotes}>
          <textarea {...bind('personalNotes')} rows={3} />
        </Field>
      </Section>

      <div className="flex justify-end gap-3">
        <Link to="/applications" className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Add application'}
        </button>
      </div>
    </form>
  );
}