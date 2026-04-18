import express from "express";
import { body } from "express-validator";

import auth from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import {
  updateProfile,
  changePassword,
} from "../controllers/profileController.js";

const router = express.Router();

/* ================= MIDDLEWARE ================= */

router.use(auth);

/* ================= ROUTES ================= */

// update profile
router.put(
  "/",
  [
    body("name").optional().trim().notEmpty().withMessage("Name cannot be empty"),
    body("email").optional().isEmail().withMessage("Valid email is required"),
  ],
  validate,
  updateProfile
);

// change password
router.put(
  "/change-password",
  [
    body("currentPassword")
      .notEmpty()
      .withMessage("Current password is required"),

    body("newPassword")
      .isLength({ min: 6 })
      .withMessage("New password must be at least 6 characters"),
  ],
  validate,
  changePassword
);

export default router;