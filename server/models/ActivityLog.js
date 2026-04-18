import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true, //  faster queries
    },

    action: {
      type: String,
      required: true,
      trim: true,
    },

    entity: {
      type: String,
      enum: ["product", "order", "customer", "invoice", "auth", "profile"],
    },

    entityId: {
      type: String,
    },

    meta: {
      type: mongoose.Schema.Types.Mixed, // flexible extra data
    },

    ip: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

/* ================= INDEXES ================= */

// compound index (already good)
activityLogSchema.index({ user: 1, createdAt: -1 });

// optional: filter by entity faster
activityLogSchema.index({ entity: 1 });

const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);

export default ActivityLog;