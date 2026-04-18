import User from "../models/User.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Customer from "../models/Customer.js";
import ActivityLog from "../models/ActivityLog.js";
import log from "../utils/activityLog.js";

/* ================= PLATFORM STATS ================= */

export const getPlatformStats = async (req, res, next) => {
  try {
    const [totalUsers, totalOrders, totalProducts, totalRevenue, recentUsers] =
      await Promise.all([
        User.countDocuments(),
        Order.countDocuments(),
        Product.countDocuments(),
        Order.aggregate([
          { $match: { paymentStatus: "paid" } },
          { $group: { _id: null, total: { $sum: "$totalAmount" } } },
        ]),
        User.find()
          .sort({ createdAt: -1 })
          .limit(5)
          .select("name email role createdAt"),
      ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalOrders,
        totalProducts,
        totalRevenue: totalRevenue[0]?.total || 0,
        recentUsers,
      },
    });
  } catch (err) {
    next(err);
  }
};

/* ================= ALL USERS ================= */

export const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 15, search } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: users,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

/* ================= CHANGE ROLE ================= */

export const changeUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!["admin", "user"].includes(role)) {
      return res
        .status(400)
        .json({ success: false, message: "Role must be 'admin' or 'user'" });
    }

    if (req.params.id === req.user.id) {
      return res
        .status(400)
        .json({ success: false, message: "You cannot change your own role" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    await log({
      userId: req.user.id,
      action: `Changed ${user.email} role to "${role}"`,
      entity: "auth",
      entityId: user._id,
      ip: req.ip,
    });

    res.json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};

/* ================= DELETE USER ================= */

export const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id) {
      return res
        .status(400)
        .json({ success: false, message: "Cannot delete your own account" });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    // Cascade delete all data belonging to this user
    await Promise.all([
      Order.deleteMany({ user: req.params.id }),
      Product.deleteMany({ user: req.params.id }),
      Customer.deleteMany({ user: req.params.id }),
      ActivityLog.deleteMany({ user: req.params.id }),
    ]);

    await log({
      userId: req.user.id,
      action: `Deleted user account: ${user.email}`,
      entity: "auth",
      ip: req.ip,
    });

    res.json({ success: true, message: "User and all their data deleted" });
  } catch (err) {
    next(err);
  }
};
