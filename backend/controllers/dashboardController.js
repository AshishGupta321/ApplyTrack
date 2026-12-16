const Application = require('../models/Application');
const asyncHandler = require('../utils/asyncHandler');
const { STATUSES } = require('../utils/constants');

const ACTIVE_STATUSES = ['Wishlist', 'Applied', 'Assessment', 'Interview'];
const LIST_FIELDS = {
  companyName: 1, jobRole: 1, status: 1, employmentType: 1,
  applicationDate: 1, interviewDate: 1, interviewStage: 1, followUpDate: 1,
};

// GET /api/dashboard/stats
const getStats = asyncHandler(async (req, res) => {
  const userId = req.user._id; // ObjectId from the verified user; aggregate() does not auto-cast strings
  const now = new Date();
    const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const monthsBack = 5;
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - monthsBack, 1));

  const [agg] = await Application.aggregate([
    { $match: { userId } }, // every facet below only sees this user's documents
    {
      $facet: {
        total: [{ $count: 'count' }],
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        monthly: [
          { $match: { applicationDate: { $gte: start } } },
          {
            $group: {
              _id: { year: { $year: '$applicationDate' }, month: { $month: '$applicationDate' } },
              count: { $sum: 1 },
            },
          },
        ],
        upcomingInterviews: [
          { $match: { interviewDate: { $gte: now } } },
          { $sort: { interviewDate: 1 } },
          { $limit: 5 },
          { $project: LIST_FIELDS },
        ],
        upcomingFollowUps: [
          { $match: { followUpDate: { $gte: now }, status: { $in: ACTIVE_STATUSES } } },
          { $sort: { followUpDate: 1 } },
          { $limit: 5 },
          { $project: LIST_FIELDS },
        ],
        overdueFollowUps: [
          { $match: { followUpDate: { $lt: now }, status: { $in: ACTIVE_STATUSES } } },
          { $sort: { followUpDate: 1 } },
          { $limit: 5 },
          { $project: LIST_FIELDS },
        ],
        recent: [
          { $sort: { applicationDate: -1, _id: -1 } },
          { $limit: 5 },
          { $project: LIST_FIELDS },
        ],
      },
    },
  ]);

  // Make sure every status appears, even with a count of 0
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  agg.byStatus.forEach((row) => { byStatus[row._id] = row.count; });

  // Fill months that have no applications with 0 so charts have a continuous axis
  const monthly = [];
  for (let i = monthsBack; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const found = agg.monthly.find(
      (m) => m._id.year === d.getUTCFullYear() && m._id.month === d.getUTCMonth() + 1
    );
    monthly.push({
      month: d.toLocaleString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }),
      count: found ? found.count : 0,
    });
  }

  res.json({
    success: true,
    stats: {
      total: agg.total[0] ? agg.total[0].count : 0,
      byStatus,
      applied: byStatus.Applied,
      interviews: byStatus.Interview,
      offers: byStatus.Offer,
      rejected: byStatus.Rejected,
      monthly,
      upcomingInterviews: agg.upcomingInterviews,
      upcomingFollowUps: agg.upcomingFollowUps,
      overdueFollowUps: agg.overdueFollowUps,
      recent: agg.recent,
    },
  });
});

module.exports = { getStats };