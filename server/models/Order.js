import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true, //  faster queries
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
    },

    /* ================= PRODUCTS ================= */

    products: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
        name: {
          type: String,
          trim: true,
        },
        price: {
          type: Number,
          min: 0,
        },
        quantity: {
          type: Number,
          default: 1,
          min: 1,
        },
      },
    ],

    /* ================= AMOUNT ================= */

    totalAmount: {
      type: Number,
      required: [true, "Total amount is required"],
      min: [0, "Total cannot be negative"],
    },

    /* ================= STATUS ================= */

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },

    orderStatus: {
      type: String,
      enum: ["processing", "shipped", "delivered", "cancelled"],
      default: "processing",
    },

    notes: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

/* ================= INDEXES ================= */

// multi-tenant queries
orderSchema.index({ user: 1, createdAt: -1 });

// filtering
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ orderStatus: 1 });

/* ================= EXPORT ================= */

const Order = mongoose.model("Order", orderSchema);

export default Order;