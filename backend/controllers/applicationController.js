const Application = require('../models/Application');
const asyncHandler = require('../utils/asyncHandler');

const ALLOWED_FIELDS = [
  'companyName', 'jobRole', 'jobDescription', 'companyWebsite', 'applicationUrl',
  'location', 'workMode', 'employmentType', 'applicationDate', 'status', 'priority',
  'recruiterName', 'recruiterEmail', 'interviewDate', 'interviewStage',
  'interviewNotes', 'interviewOutcome', 'followUpDate', 'personalNotes',
];
const REQUIRED_FIELDS = ['companyName', 'jobRole', 'status'];

// Whitelist: userId, _id etc. from the client are always ignored
const pickFields = (body) => {
  const data = {};
  for (const key of ALLOWED_FIELDS) {
    if (body[key] === undefined) continue;
    if (body[key] === '' || body[key] === null) {
      if (!REQUIRED_FIELDS.includes(key)) data[key] = null; // lets users clear optional fields
      continue;
    }
    data[key] = body[key];
  }
  return data;
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const notFoundError = (res) => {
  res.status(404);
  return new Error('Application not found');
};

// POST /api/applications
const createApplication = asyncHandler(async (req, res) => {
  const application = await Application.create({
    ...pickFields(req.body),
    userId: req.user._id, // always from the verified token
  });
  res.status(201).json({ success: true, application });
});

// GET /api/applications
const getApplications = asyncHandler(async (req, res) => {
  const { search, status, employmentType, workMode, location, sort } = req.query;
  const page = req.query.page || 1;
  const limit = req.query.limit || 10;

  const filter = { userId: req.user._id };
  if (status) filter.status = status;
  if (employmentType) filter.employmentType = employmentType;
  if (workMode) filter.workMode = workMode;
  if (location) filter.location = new RegExp(escapeRegex(location.trim()), 'i');
  if (search) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ companyName: rx }, { jobRole: rx }];
  }

  let sortBy = { applicationDate: -1, _id: -1 };
  if (sort === 'oldest') sortBy = { applicationDate: 1, _id: 1 };
  if (sort === 'interview') {
    filter.interviewDate = { $ne: null }; // only applications that have one
    sortBy = { interviewDate: 1 };
  }
    if (sort === 'followup') {
    filter.followUpDate = { $ne: null };
    sortBy = { followUpDate: 1 };
  }

  const [applications, total] = await Promise.all([
    Application.find(filter).sort(sortBy).skip((page - 1) * limit).limit(limit),
    Application.countDocuments(filter),
  ]);

  res.json({
    success: true,
    applications,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

// GET /api/applications/:id
const getApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({ _id: req.params.id, userId: req.user._id });
  if (!application) throw notFoundError(res);
  res.json({ success: true, application });
});

// PUT /api/applications/:id
const updateApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    pickFields(req.body),
    { returnDocument: 'after', runValidators: true }
  );
  if (!application) throw notFoundError(res);
  res.json({ success: true, application });
});

// PATCH /api/applications/:id/status
const updateStatus = asyncHandler(async (req, res) => {
  const application = await Application.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { status: req.body.status },
    { returnDocument: 'after', runValidators: true }
  );
  if (!application) throw notFoundError(res);
  res.json({ success: true, application });
});

// DELETE /api/applications/:id
const deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!application) throw notFoundError(res);
  res.json({ success: true, message: 'Application deleted' });
});

module.exports = {
  createApplication, getApplications, getApplication,
  updateApplication, updateStatus, deleteApplication,
};