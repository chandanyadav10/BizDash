import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import Layout from "../../components/layout/Layout";
import Badge from "../../components/ui/Badge";
import Loader from "../../components/ui/Loader";
import API from "../../services/api";
import { formatCurrency, formatDate } from "../../utils/formatCurrency";
import toast from "react-hot-toast";

const PIE_COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="rounded-lg px-4 py-3 text-sm shadow-xl"
        style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}>
        <p className="mb-1" style={{ color: "var(--text-muted)" }}>{label}</p>
        <p className="font-semibold" style={{ color: "var(--text-primary)" }}>{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    API.get("/analytics")
      .then((res) => setAnalytics(res.data.data))
      .catch(() => toast.error("Failed to load analytics"))
      .finally(() => setLoading(false));
  }, []);

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const year = new Date().getFullYear();
      const res = await API.get(`/analytics/export/csv?year=${year}`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url; a.download = `revenue_${year}.csv`; a.click();
      window.URL.revokeObjectURL(url);
      toast.success("CSV downloaded!");
    } catch { toast.error("Export failed"); }
    finally { setExporting(false); }
  };

  if (loading) return <Layout title="Dashboard"><Loader fullPage /></Layout>;

  const { summary, monthlyRevenue, recentOrders, paymentStatusBreakdown, lowStockProducts, topProducts } = analytics || {};

  const statCards = [
    { title: "Total Revenue", value: formatCurrency(summary?.totalRevenue), sub: "From paid orders", color: "text-green-400", to: "/orders" },
    { title: "Total Orders", value: summary?.totalOrders ?? 0, sub: "All time", color: "text-blue-400", to: "/orders" },
    { title: "Products", value: summary?.totalProducts ?? 0, sub: "In inventory", color: "text-purple-400", to: "/products" },
    { title: "Customers", value: summary?.totalCustomers ?? 0, sub: "Registered", color: "text-yellow-400", to: "/customers" },
  ];

  return (
    <Layout title="Dashboard">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>Overview</h2>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </p>
          </div>
          <button onClick={handleExportCSV} disabled={exporting} className="btn-ghost">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            {exporting ? "Exporting..." : "Export CSV"}
          </button>
        </div>

        {/* Pending invoice alert */}
        {summary?.pendingInvoices > 0 && (
          <Link to="/invoices">
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              className="mb-5 flex items-center gap-3 px-4 py-3 rounded-xl text-sm"
              style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", color: "#f59e0b" }}>
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span><strong>{summary.pendingInvoices}</strong> invoice{summary.pendingInvoices > 1 ? "s" : ""} pending payment — click to view</span>
            </motion.div>
          </Link>
        )}

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          {statCards.map((card, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} whileHover={{ y: -2 }}>
              <Link to={card.to}>
                <div className="card">
                  <p className="text-sm mb-1" style={{ color: "var(--text-muted)" }}>{card.title}</p>
                  <p className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>{card.value}</p>
                  <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>{card.sub}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Row 2: Bar chart + Pie chart */}
        <div className="grid lg:grid-cols-3 gap-4 mb-4">
          <div className="lg:col-span-2 card">
            <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--text-primary)" }}>Revenue — Last 6 Months</h3>
            {monthlyRevenue?.length ? (
              <ResponsiveContainer width="100%" height={210}>
                <BarChart data={monthlyRevenue} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="month" tick={{ fill: "var(--text-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false}
                    tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                  <Bar dataKey="revenue" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[210px] flex items-center justify-center text-sm" style={{ color: "var(--text-muted)" }}>
                No data yet — create orders to see revenue
              </div>
            )}
          </div>
          <div className="card">
            <h3 className="text-sm font-semibold mb-2" style={{ color: "var(--text-primary)" }}>Payment Status</h3>
            {paymentStatusBreakdown?.length ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={paymentStatusBreakdown.map(p => ({ name: p._id, value: p.count }))}
                    cx="50%" cy="45%" innerRadius={52} outerRadius={76} paddingAngle={3} dataKey="value">
                    {paymentStatusBreakdown.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "var(--bg-secondary)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: "var(--text-muted)" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[220px] flex items-center justify-center text-sm" style={{ color: "var(--text-muted)" }}>No orders yet</div>
            )}
          </div>
        </div>

        {/* Row 3: Recent orders + Top products + Low stock */}
        <div className="grid lg:grid-cols-3 gap-4">

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Recent Orders</h3>
              <Link to="/orders" className="text-xs text-accent hover:underline">View all</Link>
            </div>
            {recentOrders?.length ? (
              <div className="space-y-3">
                {recentOrders.map((order) => (
                  <div key={order._id} className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>{order.customer?.name || "Unknown"}</p>
                      <p className="text-xs" style={{ color: "var(--text-muted)" }}>{formatDate(order.createdAt)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <span className="text-sm font-semibold text-green-400">{formatCurrency(order.totalAmount)}</span>
                      <Badge label={order.paymentStatus} />
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-center py-8" style={{ color: "var(--text-muted)" }}>No orders yet</p>}
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Top Products</h3>
              <Link to="/products" className="text-xs text-accent hover:underline">View all</Link>
            </div>
            {topProducts?.length ? (
              <div className="space-y-3">
                {topProducts.map((p, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-md bg-accent/10 text-accent text-xs font-bold flex items-center justify-center flex-shrink-0">{i + 1}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>{p._id}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <div className="flex-1 h-1 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }}>
                          <div className="h-full bg-accent rounded-full" style={{ width: `${Math.min((p.totalSold / (topProducts[0]?.totalSold || 1)) * 100, 100)}%` }} />
                        </div>
                        <span className="text-xs flex-shrink-0" style={{ color: "var(--text-muted)" }}>{p.totalSold} sold</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-sm text-center py-8" style={{ color: "var(--text-muted)" }}>No sales data yet</p>}
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Low Stock Alerts</h3>
              <Link to="/products" className="text-xs text-accent hover:underline">Manage</Link>
            </div>
            {lowStockProducts?.length ? (
              <div className="space-y-2">
                {lowStockProducts.map((p) => (
                  <div key={p._id} className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg"
                    style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.12)" }}>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>{p.name}</p>
                      <p className="text-xs" style={{ color: "var(--text-muted)" }}>{p.category || "Uncategorized"}</p>
                    </div>
                    <span className="text-xs font-bold px-2 py-1 rounded-full flex-shrink-0"
                      style={{ background: "rgba(239,68,68,0.15)", color: "#f87171" }}>{p.quantity} left</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 gap-2">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "rgba(16,185,129,0.1)" }}>
                  <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>All stock levels healthy</p>
              </div>
            )}
          </div>

        </div>
      </motion.div>
    </Layout>
  );
}
