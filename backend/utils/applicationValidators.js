const { body, param, query } = require('express-validator');
const {
  STATUSES, WORK_MODES, EMPLOYMENT_TYPES, PRIORITIES, INTERVIEW_OUTCOMES,
} = require('./constants');

const idRule = [param('id').isMongoId().withMessage('Invalid application ID')];

const requiredText = (field, label, isCreate) => {
  let chain = body(field);
  if (!isCreate) chain = chain.optional(); // on update, only validate if sent
  return chain
    .isString().withMessage(`${label} must be text`)
    .trim()
    .notEmpty().withMessage(`${label} is required`)
    .isLength({ max: 100 }).withMessage(`${label} is too long`);
};

const text = (field, max) =>
  body(field).optional({ values: 'falsy' })
    .isString().withMessage(`${field} must be text`)
    .trim()
    .isLength({ max }).withMessage(`${field} cannot exceed ${max} characters`);

const oneOf = (field, list) =>
  body(field).optional({ values: 'falsy' })
    .isIn(list).withMessage(`${field} must be one of: ${list.join(', ')}`);

const date = (field) =>
  body(field).optional({ values: 'falsy' })
    .isISO8601().withMessage(`${field} must be a valid date`);

const url = (field) =>
  body(field).optional({ values: 'falsy' })
    .isString().withMessage(`${field} must be text`)
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage(`${field} must be a valid http(s) URL`);

const fieldRules = (isCreate) => [
  requiredText('companyName', 'Company name', isCreate),
  requiredText('jobRole', 'Job role', isCreate),
  text('jobDescription', 5000),
  url('companyWebsite'),
  url('applicationUrl'),
  text('location', 100),
  oneOf('workMode', WORK_MODES),
  oneOf('employmentType', EMPLOYMENT_TYPES),
  date('applicationDate'),
  oneOf('status', STATUSES),
  oneOf('priority', PRIORITIES),
  text('recruiterName', 100),
  body('recruiterEmail').optional({ values: 'falsy' })
    .isString().isEmail().withMessage('Recruiter email must be a valid email'),
  date('interviewDate'),
  text('interviewStage', 100),
  text('interviewNotes', 3000),
  oneOf('interviewOutcome', INTERVIEW_OUTCOMES),
  date('followUpDate'),
  text('personalNotes', 3000),
];

const createRules = fieldRules(true);
const updateRules = [...idRule, ...fieldRules(false)];

const statusRules = [
  ...idRule,
  body('status').isIn(STATUSES).withMessage(`status must be one of: ${STATUSES.join(', ')}`),
];

const listRules = [
  query('search').optional().isString().withMessage('search must be text'),
  query('location').optional().isString().withMessage('location must be text'),
  query('status').optional().isIn(STATUSES).withMessage('Invalid status filter'),
  query('employmentType').optional().isIn(EMPLOYMENT_TYPES).withMessage('Invalid employment type'),
  query('workMode').optional().isIn(WORK_MODES).withMessage('Invalid work mode'),
  query('sort').optional().isIn(['newest', 'oldest', 'interview', 'followup']).withMessage('Invalid sort option'),  query('page').optional().isInt({ min: 1 }).withMessage('page must be 1 or more').toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('limit must be 1-50').toInt(),
];

module.exports = { idRule, createRules, updateRules, statusRules, listRules };