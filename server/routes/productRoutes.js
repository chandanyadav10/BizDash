import express from "express";
import { body, param } from "express-validator";

import auth from "../middleware/authMiddleware.js";
import validate from "../middleware/validate.js";
import * as ctrl from "../controllers/productController.js";

const router = express.Router();

/* ================= VALIDATION ================= */

const productValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Product name is required"),

  body("price")
    .isFloat({ min: 0 })
    .withMessage("Price must be a non-negative number"),

  body("quantity")
    .isInt({ min: 0 })
    .withMessage("Quantity must be a non-negative integer"),
];

/* ================= MIDDLEWARE ================= */

router.use(auth);

/* ================= ROUTES ================= */

// low stock
router.get("/low-stock", ctrl.getLowStockProducts);

// list + create
router
  .route("/")
  .get(ctrl.getProducts)
  .post(productValidation, validate, ctrl.createProduct);

// get / update / delete
router
  .route("/:id")
  .get(
    [param("id").isMongoId().withMessage("Invalid product ID")],
    validate,
    ctrl.getProduct
  )
  .put(
    [
      param("id").isMongoId().withMessage("Invalid product ID"),

      body("name").optional().trim().notEmpty(),
      body("price").optional().isFloat({ min: 0 }),
      body("quantity").optional().isInt({ min: 0 }),
    ],
    validate,
    ctrl.updateProduct
  )
  .delete(
    [param("id").isMongoId().withMessage("Invalid product ID")],
    validate,
    ctrl.deleteProduct
  );

export default router;