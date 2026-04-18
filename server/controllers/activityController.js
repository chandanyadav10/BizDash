import ActivityLog from "../models/ActivityLog.js";

export const getActivityLogs = async (req, res, next) => {
  try {
    let { page = 1, limit = 20, entity } = req.query;

    // ensure numbers
    page = Number(page);
    limit = Number(limit);

    const query = { user: req.user.id };
    if (entity) query.entity = entity;

    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      ActivityLog.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      ActivityLog.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: logs,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};