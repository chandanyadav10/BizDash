import express from "express";
import auth from "../middleware/authMiddleware.js";
import { getActivityLogs } from "../controllers/activityController.js";

const router = express.Router();

router.get("/", auth, getActivityLogs);

export default router;