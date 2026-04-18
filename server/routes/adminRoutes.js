import express from "express";
import auth from "../middleware/authMiddleware.js";
import admin from "../middleware/adminMiddleware.js";
import {
  getPlatformStats,
  getAllUsers,
  changeUserRole,
  deleteUser,
} from "../controllers/adminController.js";

const router = express.Router();

// Both middlewares on every admin route
router.use(auth, admin);

router.get("/stats", getPlatformStats);
router.get("/users", getAllUsers);
router.put("/users/:id/role", changeUserRole);
router.delete("/users/:id", deleteUser);

export default router;
