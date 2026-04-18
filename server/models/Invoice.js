import mongoose from "mongoose";

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
    },

    /* ================= SNAPSHOT ================= */

    customerSnapshot: {
      name: String,
      email: String,
      phone: String,
      address: String,
    },

    /* ================= ITEMS ================= */

    items: [
      {
        name: { type: String, required: true },
        quantity: { type: Number, default: 1, min: 1 },
        price: { type: Number, required: true, min: 0 },
        total: { type: Number, required: true, min: 0 },
      },
    ],

    /* ================= AMOUNTS ================= */

    subtotal: { type: Number, required: true, min: 0 },

    tax: {
      type: Number,
      default: 0,
      min: 0,
    },

    taxAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    /* ================= STATUS ================= */

    status: {
      type: String,
      enum: ["draft", "sent", "paid", "overdue", "cancelled"],
      default: "draft",
    },

    dueDate: {
      type: Date,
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
invoiceSchema.index({ user: 1, createdAt: -1 });

// invoice lookup
invoiceSchema.index({ invoiceNumber: 1 });

/* ================= VIRTUAL ================= */

// optional: calculate final amount check
invoiceSchema.virtual("calculatedTotal").get(function () {
  return this.subtotal + this.taxAmount - this.discount;
});

const Invoice = mongoose.model("Invoice", invoiceSchema);

export default Invoice;