import User from "../models/User.js";
import log from "../utils/activityLog.js";

/* ================= UPDATE PROFILE ================= */

export const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;

    //  optional: prevent empty updates
    if (!name && !email) {
      return res.status(400).json({
        success: false,
        message: "At least one field is required",
      });
    }

    //  check email uniqueness (important)
    if (email) {
      const existing = await User.findOne({ email });
      if (existing && existing._id.toString() !== req.user.id) {
        return res.status(409).json({
          success: false,
          message: "Email already in use",
        });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email },
      { new: true, runValidators: true }
    );

    await log({
      userId: req.user.id,
      action: "Updated profile",
      entity: "profile",
      ip: req.ip,
    });

    res.json({
      success: true,
      user: {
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

/* ================= CHANGE PASSWORD ================= */

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    //  validation
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Both passwords are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters",
      });
    }

    const user = await User.findById(req.user.id).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    //  prevent same password reuse
    const isSame = await user.comparePassword(newPassword);
    if (isSame) {
      return res.status(400).json({
        success: false,
        message: "New password must be different",
      });
    }

    user.password = newPassword;
    await user.save(); // bcrypt hook runs

    await log({
      userId: req.user.id,
      action: "Changed password",
      entity: "profile",
      ip: req.ip,
    });

    res.json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (err) {
    next(err);
  }
};