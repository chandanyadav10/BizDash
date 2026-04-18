import Product from "../models/Product.js";
import log from "../utils/activityLog.js";

/* ================= CREATE ================= */

export const createProduct = async (req, res, next) => {
  try {
    const product = await Product.create({
      ...req.body,
      user: req.user.id,
    });

    await log({
      userId: req.user.id,
      action: `Created product "${product.name}"`,
      entity: "product",
      entityId: product._id,
      ip: req.ip,
    });

    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (err) {
    next(err);
  }
};

/* ================= GET ALL ================= */

export const getProducts = async (req, res, next) => {
  try {
    let { page = 1, limit = 10, search, category } = req.query;

    page = Number(page);
    limit = Number(limit);

    if (limit > 50) limit = 50; // safety

    const query = { user: req.user.id };

    //  better search (no index dependency)
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ];
    }

    if (category) query.category = category;

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Product.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: products,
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

export const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.json({
      success: true,
      data: product,
    });
  } catch (err) {
    next(err);
  }
};

/* ================= UPDATE ================= */

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await log({
      userId: req.user.id,
      action: `Updated product "${product.name}"`,
      entity: "product",
      entityId: product._id,
      ip: req.ip,
    });

    res.json({
      success: true,
      data: product,
    });
  } catch (err) {
    next(err);
  }
};

/* ================= DELETE ================= */

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await log({
      userId: req.user.id,
      action: `Deleted product "${product.name}"`,
      entity: "product",
      entityId: product._id,
      ip: req.ip,
    });

    res.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (err) {
    next(err);
  }
};

/* ================= LOW STOCK ================= */

export const getLowStockProducts = async (req, res, next) => {
  try {
    let threshold = Number(req.query.threshold) || 5;

    if (threshold < 0) threshold = 0;

    const products = await Product.find({
      user: req.user.id,
      quantity: { $lte: threshold },
    })
      .sort({ quantity: 1 })
      .limit(20);

    res.json({
      success: true,
      data: products,
      threshold,
    });
  } catch (err) {
    next(err);
  }
};