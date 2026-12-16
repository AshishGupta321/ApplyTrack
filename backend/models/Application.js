const mongoose = require('mongoose');
const {
  STATUSES, WORK_MODES, EMPLOYMENT_TYPES, PRIORITIES, INTERVIEW_OUTCOMES,
} = require('../utils/constants');

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyName: { type: String, required: [true, 'Company name is required'], trim: true, maxlength: 100 },
    jobRole: { type: String, required: [true, 'Job role is required'], trim: true, maxlength: 100 },
    jobDescription: { type: String, trim: true, maxlength: 5000 },
    companyWebsite: { type: String, trim: true, maxlength: 300 },
    applicationUrl: { type: String, trim: true, maxlength: 500 },
    location: { type: String, trim: true, maxlength: 100 },
    workMode: { type: String, enum: WORK_MODES },
    employmentType: { type: String, enum: EMPLOYMENT_TYPES },
    applicationDate: { type: Date, default: Date.now },
    status: { type: String, enum: STATUSES, default: 'Applied', required: true },
    priority: { type: String, enum: PRIORITIES, default: 'Medium' },
    recruiterName: { type: String, trim: true, maxlength: 100 },
    recruiterEmail: { type: String, trim: true, lowercase: true, maxlength: 150 },
    interviewDate: { type: Date },
    interviewStage: { type: String, trim: true, maxlength: 100 },
    interviewNotes: { type: String, trim: true, maxlength: 3000 },
    interviewOutcome: { type: String, enum: INTERVIEW_OUTCOMES },
    followUpDate: { type: Date },
    personalNotes: { type: String, trim: true, maxlength: 3000 },
  },
  { timestamps: true }
);

// Indexes for the most common queries (always scoped by userId first)
applicationSchema.index({ userId: 1, status: 1 });
applicationSchema.index({ userId: 1, applicationDate: -1 });
applicationSchema.index({ userId: 1, interviewDate: 1 });
applicationSchema.index({ userId: 1, followUpDate: 1 });

module.exports = mongoose.model('Application', applicationSchema);