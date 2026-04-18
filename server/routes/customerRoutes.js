import express from "express";
import { body, param } from "express-validator";

import auth from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import * as ctrl from "../controllers/customerController.js";

const router = express.Router();

/* ================= MIDDLEWARE ================= */

router.use(auth);

/* ================= ROUTES ================= */

router
  .route("/")
  .get(ctrl.getCustomers)
  .post(
    [
      body("name")
        .trim()
        .notEmpty()
        .withMessage("Customer name is required"),
    ],
    validate,
    ctrl.createCustomer
  );

router
  .route("/:id")
  .get(
    [param("id").isMongoId().withMessage("Invalid customer ID")],
    validate,
    ctrl.getCustomer
  )
  .put(
    [param("id").isMongoId().withMessage("Invalid customer ID")],
    validate,
    ctrl.updateCustomer
  )
  .delete(
    [param("id").isMongoId().withMessage("Invalid customer ID")],
    validate,
    ctrl.deleteCustomer
  );

/* ================= EXPORT ================= */

export default router;