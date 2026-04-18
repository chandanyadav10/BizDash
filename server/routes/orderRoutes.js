import express from "express";
import { body, param } from "express-validator";

import auth from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import * as ctrl from "../controllers/orderController.js";

const router = express.Router();

/* ================= MIDDLEWARE ================= */

router.use(auth);

/* ================= ROUTES ================= */

// list + create
router
  .route("/")
  .get(ctrl.getOrders)
  .post(
    [
      body("products")
        .isArray({ min: 1 })
        .withMessage("At least one product required"),

      body("products.*.price")
        .optional()
        .isFloat({ min: 0 })
        .withMessage("Price must be non-negative"),

      body("products.*.quantity")
        .optional()
        .isInt({ min: 1 })
        .withMessage("Quantity must be at least 1"),

      // ⚠️ ideally compute on backend, but keeping validation if you still accept it
      body("totalAmount")
        .optional()
        .isFloat({ min: 0 })
        .withMessage("Total amount must be non-negative"),
    ],
    validate,
    ctrl.createOrder
  );

// get / update / delete
router
  .route("/:id")
  .get(
    [param("id").isMongoId().withMessage("Invalid order ID")],
    validate,
    ctrl.getOrder
  )
  .put(
    [
      param("id").isMongoId().withMessage("Invalid order ID"),

      body("orderStatus")
        .optional()
        .isIn(["processing", "shipped", "delivered", "cancelled"])
        .withMessage("Invalid order status"),

      body("paymentStatus")
        .optional()
        .isIn(["pending", "paid", "failed", "refunded"])
        .withMessage("Invalid payment status"),
    ],
    validate,
    ctrl.updateOrderStatus
  )
  .delete(
    [param("id").isMongoId().withMessage("Invalid order ID")],
    validate,
    ctrl.deleteOrder
  );

export default router;