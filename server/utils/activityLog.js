import ActivityLog from "../models/ActivityLog.js";

const log = async ({ userId, action, entity, entityId, meta, ip }) => {
  try {
    await ActivityLog.create({
      user: userId,
      action,
      entity,
      entityId: entityId?.toString(),
      meta,
      ip,
    });
  } catch (err) {
    //  logging must never break app flow
    console.error("[ActivityLog error]", err.message);
  }
};

export default log;