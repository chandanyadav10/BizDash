import express from "express";
import { param } from "express-validator";

import auth from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import * as ctrl from "../controllers/invoiceController.js";

const router = express.Router();

/* ================= MIDDLEWARE ================= */

router.use(auth);

/* ================= ROUTES ================= */

// list + create
router
  .route("/")
  .get(ctrl.getInvoices)
  .post(ctrl.createInvoice);

// get / update status / delete
router
  .route("/:id")
  .get(
    [param("id").isMongoId().withMessage("Invalid invoice ID")],
    validate,
    ctrl.getInvoice
  )
  .put(
    [param("id").isMongoId().withMessage("Invalid invoice ID")],
    validate,
    ctrl.updateInvoiceStatus
  )
  .delete(
    [param("id").isMongoId().withMessage("Invalid invoice ID")],
    validate,
    ctrl.deleteInvoice
  );

export default router;