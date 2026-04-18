import express from "express";
import { body } from "express-validator";

import {
  registerUser,
  loginUser,
  getMe,
} from "../controllers/authController.js";

import auth from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";

const router = express.Router();

/* ================= REGISTER ================= */

router.post(
  "/register",
  [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Name is required"),

    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email is required"),

    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
  ],
  validate,
  registerUser
);

/* ================= LOGIN ================= */

router.post(
  "/login",
  [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Valid email is required"),

    body("password")
      .notEmpty()
      .withMessage("Password is required"),
  ],
  validate,
  loginUser
);

/* ================= GET ME ================= */

router.get("/me", auth, getMe);

export default router;