import Invoice from "../models/Invoice.js";
import Customer from "../models/Customer.js";
import log from "../utils/activityLog.js";

/* ================= HELPER ================= */

const generateInvoiceNumber = async () => {
  const count = await Invoice.countDocuments();
  return `INV-${String(count + 1).padStart(5, "0")}`;
};

/* ================= CREATE ================= */

export const createInvoice = async (req, res, next) => {
  try {
    const {
      customerId,
      items,
      tax = 0,
      discount = 0,
      dueDate,
      notes,
      orderId,
    } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({
        success: false,
        message: "At least one item is required",
      });
    }

    /* ===== CUSTOMER SNAPSHOT ===== */

    let customerSnapshot = {};

    if (customerId) {
      const customer = await Customer.findById(customerId);

      if (customer) {
        customerSnapshot = {
          name: customer.name,
          email: customer.email,
          phone: customer.phone,
          address: customer.address,
        };
      }
    }

    /* ===== CALCULATIONS ===== */

    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const taxAmount = Number(((subtotal * tax) / 100).toFixed(2));
    const totalAmount = Number((subtotal + taxAmount - discount).toFixed(2));

    const itemsWithTotal = items.map((item) => ({
      ...item,
      total: Number((item.price * item.quantity).toFixed(2)),
    }));

    /* ===== CREATE ===== */

    const invoice = await Invoice.create({
      invoiceNumber: await generateInvoiceNumber(),
      user: req.user.id,
      order: orderId || undefined,
      customer: customerId || undefined,
      customerSnapshot,
      items: itemsWithTotal,
      subtotal,
      tax,
      taxAmount,
      discount,
      totalAmount,
      dueDate,
      notes,
    });

    /* ===== ACTIVITY LOG ===== */

    await log({
      userId: req.user.id,
      action: `Created invoice ${invoice.invoiceNumber}`,
      entity: "invoice",
      entityId: invoice._id,
      ip: req.ip,
    });

    res.status(201).json({
      success: true,
      data: invoice,
    });
  } catch (err) {
    next(err);
  }
};

/* ================= GET ALL ================= */

export const getInvoices = async (req, res, next) => {
  try {
    let { page = 1, limit = 10, status } = req.query;

    page = Number(page);
    limit = Number(limit);

    if (limit > 50) limit = 50; // safety

    const query = { user: req.user.id };
    if (status) query.status = status;

    const skip = (page - 1) * limit;

    const [invoices, total] = await Promise.all([
      Invoice.find(query)
        .populate("customer", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Invoice.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: invoices,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

/* ================= GET ONE ================= */

export const getInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      user: req.user.id,
    })
      .populate("customer", "name email phone address")
      .populate("order", "orderStatus paymentStatus");

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found",
      });
    }

    res.json({
      success: true,
      data: invoice,
    });
  } catch (err) {
    next(err);
  }
};

/* ================= UPDATE STATUS ================= */

export const updateInvoiceStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { status },
      { new: true, runValidators: true }
    );

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found",
      });
    }

    await log({
      userId: req.user.id,
      action: `Updated invoice ${invoice.invoiceNumber} status to ${status}`,
      entity: "invoice",
      entityId: invoice._id,
      ip: req.ip,
    });

    res.json({
      success: true,
      data: invoice,
    });
  } catch (err) {
    next(err);
  }
};

/* ================= DELETE ================= */

export const deleteInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!invoice) {
      return res.status(404).json({
        success: false,
        message: "Invoice not found",
      });
    }

    res.json({
      success: true,
      message: "Invoice deleted",
    });
  } catch (err) {
    next(err);
  }
};