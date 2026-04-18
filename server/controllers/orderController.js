import Order from "../models/Order.js";
import Customer from "../models/Customer.js";

/* ================= CREATE ================= */

export const createOrder = async (req, res, next) => {
  try {
    const order = await Order.create({
      ...req.body,
      user: req.user.id,
    });

    //  update customer stats safely
    if (req.body.customer && req.body.totalAmount) {
      await Customer.findByIdAndUpdate(req.body.customer, {
        $inc: {
          totalOrders: 1,
          totalSpent: Number(req.body.totalAmount),
        },
      });
    }

    res.status(201).json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

/* ================= GET ALL ================= */

export const getOrders = async (req, res, next) => {
  try {
    let { page = 1, limit = 10, paymentStatus, orderStatus } = req.query;

    page = Number(page);
    limit = Number(limit);

    if (limit > 50) limit = 50; // safety

    const query = { user: req.user.id };

    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (orderStatus) query.orderStatus = orderStatus;

    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate("customer", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Order.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: orders,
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

export const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user.id,
    }).populate("customer", "name email phone");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

/* ================= UPDATE ================= */

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus, notes } = req.body;

    const update = {};

    if (orderStatus) update.orderStatus = orderStatus;
    if (paymentStatus) update.paymentStatus = paymentStatus;
    if (notes !== undefined) update.notes = notes;

    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      update,
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

/* ================= DELETE ================= */

export const deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.json({
      success: true,
      message: "Order deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};