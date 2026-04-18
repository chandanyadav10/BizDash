import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Customer from "../models/Customer.js";
import Invoice from "../models/Invoice.js";

export const getAnalytics = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const [
      totalOrdersCount,
      totalRevenueAgg,
      totalProducts,
      totalCustomers,
      monthlyRevenue,
      recentOrders,
      orderStatusBreakdown,
      paymentStatusBreakdown,
      lowStockProducts,
      topProductsAgg,
      pendingInvoices,
    ] = await Promise.all([
      Order.countDocuments({ user: userId }),

      Order.aggregate([
        { $match: { user: userId, paymentStatus: "paid" } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),

      Product.countDocuments({ user: userId }),
      Customer.countDocuments({ user: userId }),

      Order.aggregate([
        { $match: { user: userId, createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            revenue: { $sum: "$totalAmount" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),

      Order.find({ user: userId })
        .populate("customer", "name")
        .sort({ createdAt: -1 })
        .limit(5)
        .select("totalAmount paymentStatus orderStatus createdAt customer"),

      Order.aggregate([
        { $match: { user: userId } },
        { $group: { _id: "$orderStatus", count: { $sum: 1 } } },
      ]),

      Order.aggregate([
        { $match: { user: userId } },
        { $group: { _id: "$paymentStatus", count: { $sum: 1 } } },
      ]),

      Product.find({
        user: userId,
        quantity: { $lte: 5 },
      })
        .sort({ quantity: 1 })
        .limit(5)
        .select("name quantity category"),

      Order.aggregate([
        { $match: { user: userId } },
        { $unwind: "$products" },
        {
          $group: {
            _id: "$products.name",
            totalSold: { $sum: "$products.quantity" },
            revenue: {
              $sum: {
                $multiply: ["$products.price", "$products.quantity"],
              },
            },
          },
        },
        { $sort: { totalSold: -1 } },
        { $limit: 5 },
      ]),

      Invoice.countDocuments({
        user: userId,
        status: { $in: ["draft", "sent", "overdue"] },
      }),
    ]);

    const monthNames = [
      "Jan","Feb","Mar","Apr","May","Jun",
      "Jul","Aug","Sep","Oct","Nov","Dec"
    ];

    const formattedMonthly = monthlyRevenue.map((m) => ({
      month: monthNames[m._id.month - 1],
      revenue: m.revenue,
      orders: m.orders,
    }));

    res.json({
      success: true,
      data: {
        summary: {
          totalOrders: totalOrdersCount,
          totalRevenue: totalRevenueAgg[0]?.total || 0,
          totalProducts,
          totalCustomers,
          pendingInvoices,
        },
        monthlyRevenue: formattedMonthly,
        recentOrders,
        orderStatusBreakdown,
        paymentStatusBreakdown,
        lowStockProducts,
        topProducts: topProductsAgg,
      },
    });
  } catch (err) {
    next(err);
  }
};


export const exportRevenueCSV = async (req, res, next) => {
  try {
    let { year = new Date().getFullYear() } = req.query;
    year = Number(year);

    const start = new Date(`${year}-01-01`);
    const end = new Date(`${year}-12-31T23:59:59`);

    const orders = await Order.find({
      user: req.user.id,
      createdAt: { $gte: start, $lte: end },
    })
      .populate("customer", "name email")
      .sort({ createdAt: 1 })
      .select(
        "totalAmount paymentStatus orderStatus createdAt customer invoiceNumber"
      );

    /* ================= CSV ================= */

    const rows = [
      ["Order ID", "Date", "Customer", "Amount (INR)", "Payment Status", "Order Status"],
      ...orders.map((o) => [
        o._id.toString().slice(-6).toUpperCase(),
        new Date(o.createdAt).toLocaleDateString("en-IN"),
        o.customer?.name || "Unknown",
        o.totalAmount.toFixed(2),
        o.paymentStatus,
        o.orderStatus,
      ]),
    ];

    const csv = rows.map((r) => r.join(",")).join("\n");

    /* ================= HEADERS ================= */

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=revenue_${year}.csv`
    );

    res.send(csv);
  } catch (err) {
    next(err);
  }
};