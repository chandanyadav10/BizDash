import express from "express";
import auth from "../middleware/authMiddleware.js";
import {
  getAnalytics,
  exportRevenueCSV,
} from "../controllers/analyticsController.js";

const router = express.Router();

router.get("/", auth, getAnalytics);
router.get("/export/csv", auth, exportRevenueCSV);

export default router;