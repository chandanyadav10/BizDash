import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: [100, "Name too long"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description too long"],
      default: "",
    },

    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },

    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [0, "Quantity cannot be negative"],
      default: 0,
    },

    category: {
      type: String,
      trim: true,
      default: "General",
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true, //  faster queries
    },
  },
  {
    timestamps: true,
  }
);

/* ================= INDEXES ================= */

// text search
productSchema.index({ name: "text", category: "text" });

// multi-tenant queries
productSchema.index({ user: 1, createdAt: -1 });

/* ================= EXPORT ================= */

const Product = mongoose.model("Product", productSchema);

export default Product;