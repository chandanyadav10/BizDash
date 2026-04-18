import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import Layout from "../../components/layout/Layout";
import Modal from "../../components/ui/Modal";
import Loader from "../../components/ui/Loader";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import API from "../../services/api";
import { formatCurrency, formatDate } from "../../utils/formatCurrency";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [filterPayment, setFilterPayment] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ totalAmount: "", notes: "", products: [{ name: "", price: "", quantity: 1 }] });
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await API.get("/orders", {
        params: { page, limit: 10, paymentStatus: filterPayment || undefined, orderStatus: filterStatus || undefined },
      });
      setOrders(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [filterPayment, filterStatus]);

  useEffect(() => { fetchOrders(1); }, [fetchOrders]);

  const handleCreateOrder = async () => {
    if (!form.totalAmount) { toast.error("Total amount is required"); return; }
    setSaving(true);
    try {
      await API.post("/orders", {
        ...form,
        totalAmount: Number(form.totalAmount),
        products: form.products.filter((p) => p.name),
      });
      toast.success("Order created");
      setModal(false);
      setForm({ totalAmount: "", notes: "", products: [{ name: "", price: "", quantity: 1 }] });
      fetchOrders(1);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create order");
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id, field, value) => {
    setUpdatingId(id);
    try {
      await API.put(`/orders/${id}`, { [field]: value });
      toast.success("Order updated");
      fetchOrders(pagination.page);
    } catch {
      toast.error("Update failed");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this order?")) return;
    try {
      await API.delete(`/orders/${id}`);
      toast.success("Order deleted");
      fetchOrders(pagination.page);
    } catch {
      toast.error("Delete failed");
    }
  };

  const updateProductField = (i, field, value) => {
    const updated = [...form.products];
    updated[i] = { ...updated[i], [field]: value };
    setForm({ ...form, products: updated });
  };

  return (
    <Layout title="Orders">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold">Orders</h2>
          <p className="text-sm text-gray-400">{pagination.total} total orders</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <select
            className="input-base max-w-[140px] py-2"
            value={filterPayment}
            onChange={(e) => setFilterPayment(e.target.value)}
          >
            <option value="">All Payments</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
          <select
            className="input-base max-w-[140px] py-2"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <Button onClick={() => setModal(true)}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Order
          </Button>
        </div>
      </div>

      <div className="card overflow-x-auto">
        {loading ? (
          <Loader fullPage />
        ) : orders.length === 0 ? (
          <div className="py-16 text-center text-gray-500">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p>No orders found</p>
          </div>
        ) : (
          <table className="w-full text-sm min-w-[700px]">
            <thead>
              <tr className="text-left text-gray-400 border-b border-white/5 text-xs uppercase tracking-wide">
                <th className="pb-3 pr-4">Order ID</th>
                <th className="pb-3 pr-4">Customer</th>
                <th className="pb-3 pr-4">Amount</th>
                <th className="pb-3 pr-4">Payment</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order, i) => (
                <motion.tr
                  key={order._id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="border-b border-white/5 hover:bg-white/2 transition"
                >
                  <td className="py-3.5 pr-4 font-mono text-xs text-gray-400">
                    #{order._id.slice(-6).toUpperCase()}
                  </td>
                  <td className="py-3.5 pr-4">{order.customer?.name || "—"}</td>
                  <td className="py-3.5 pr-4 font-semibold text-green-400">{formatCurrency(order.totalAmount)}</td>
                  <td className="py-3.5 pr-4">
                    <select
                      className="bg-transparent text-xs border border-white/10 rounded px-2 py-1 outline-none focus:border-accent"
                      value={order.paymentStatus}
                      onChange={(e) => updateStatus(order._id, "paymentStatus", e.target.value)}
                      disabled={updatingId === order._id}
                    >
                      {["pending", "paid", "failed", "refunded"].map((s) => (
                        <option key={s} value={s} className="bg-card">{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3.5 pr-4">
                    <select
                      className="bg-transparent text-xs border border-white/10 rounded px-2 py-1 outline-none focus:border-accent"
                      value={order.orderStatus}
                      onChange={(e) => updateStatus(order._id, "orderStatus", e.target.value)}
                      disabled={updatingId === order._id}
                    >
                      {["processing", "shipped", "delivered", "cancelled"].map((s) => (
                        <option key={s} value={s} className="bg-card">{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3.5 pr-4 text-gray-400 text-xs">{formatDate(order.createdAt)}</td>
                  <td className="py-3.5 text-right">
                    <Button variant="danger" onClick={() => handleDelete(order._id)} className="py-1 px-2 text-xs">
                      Delete
                    </Button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {pagination.pages > 1 && (
        <div className="flex justify-end gap-2 mt-4">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => fetchOrders(p)}
              className={`w-8 h-8 rounded-lg text-sm transition ${p === pagination.page ? "bg-accent text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"}`}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Create Order Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Create Order">
        <div className="space-y-4">
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Total Amount (₹) *</label>
            <input
              className="input-base"
              type="number"
              min="0"
              placeholder="0.00"
              value={form.totalAmount}
              onChange={(e) => setForm({ ...form, totalAmount: e.target.value })}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs text-gray-400">Products</label>
              <button
                className="text-xs text-accent hover:underline"
                onClick={() => setForm({ ...form, products: [...form.products, { name: "", price: "", quantity: 1 }] })}
              >
                + Add row
              </button>
            </div>
            <div className="space-y-2">
              {form.products.map((prod, i) => (
                <div key={i} className="grid grid-cols-3 gap-2">
                  <input
                    className="input-base col-span-1 py-2 text-sm"
                    placeholder="Name"
                    value={prod.name}
                    onChange={(e) => updateProductField(i, "name", e.target.value)}
                  />
                  <input
                    className="input-base py-2 text-sm"
                    placeholder="Price"
                    type="number"
                    value={prod.price}
                    onChange={(e) => updateProductField(i, "price", e.target.value)}
                  />
                  <input
                    className="input-base py-2 text-sm"
                    placeholder="Qty"
                    type="number"
                    value={prod.quantity}
                    onChange={(e) => updateProductField(i, "quantity", e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Notes</label>
            <input
              className="input-base"
              placeholder="Optional notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <Button variant="ghost" onClick={() => setModal(false)} className="flex-1 justify-center">Cancel</Button>
          <Button onClick={handleCreateOrder} disabled={saving} className="flex-1 justify-center">
            {saving ? "Creating..." : "Create Order"}
          </Button>
        </div>
      </Modal>
    </Layout>
  );
}
