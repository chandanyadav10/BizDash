import { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import Layout from "../../components/layout/Layout";
import Modal from "../../components/ui/Modal";
import Loader from "../../components/ui/Loader";
import Badge from "../../components/ui/Badge";
import API from "../../services/api";
import { formatCurrency, formatDate } from "../../utils/formatCurrency";

const STATUS_OPTIONS = ["draft", "sent", "paid", "overdue", "cancelled"];
const EMPTY_FORM = { items: [{ name: "", quantity: 1, price: "" }], tax: 18, discount: 0, notes: "", dueDate: "", customerId: "" };

function InvoicePrint({ invoice, onClose }) {
  const handlePrint = () => window.print();
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" style={{ background: "rgba(0,0,0,0.7)" }}>
      <div className="min-h-screen flex items-start justify-center p-6">
        <div className="relative w-full max-w-2xl">
          <div className="flex items-center gap-3 mb-4 print:hidden">
            <button onClick={handlePrint} className="btn-primary">Print / Save PDF</button>
            <button onClick={onClose} className="btn-ghost">Close</button>
          </div>
          <div id="invoice-print" className="rounded-xl p-8 text-sm"
            style={{ background: "#fff", color: "#0f172a" }}>
            {/* Header */}
            <div className="flex justify-between items-start mb-8">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <span className="font-bold text-lg">BizDash</span>
                </div>
                <p className="text-gray-500 text-xs">Your Business Name</p>
                <p className="text-gray-500 text-xs">contact@yourbusiness.com</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-blue-600">{invoice.invoiceNumber}</p>
                <span className="inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold capitalize"
                  style={{
                    background: invoice.status === "paid" ? "#dcfce7" : invoice.status === "overdue" ? "#fee2e2" : "#fef3c7",
                    color: invoice.status === "paid" ? "#16a34a" : invoice.status === "overdue" ? "#dc2626" : "#d97706"
                  }}>
                  {invoice.status}
                </span>
              </div>
            </div>
            {/* Bill to */}
            {invoice.customerSnapshot?.name && (
              <div className="mb-6 p-4 rounded-lg" style={{ background: "#f8fafc" }}>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Bill To</p>
                <p className="font-semibold">{invoice.customerSnapshot.name}</p>
                {invoice.customerSnapshot.email && <p className="text-gray-500 text-xs">{invoice.customerSnapshot.email}</p>}
                {invoice.customerSnapshot.phone && <p className="text-gray-500 text-xs">{invoice.customerSnapshot.phone}</p>}
                {invoice.customerSnapshot.address && <p className="text-gray-500 text-xs">{invoice.customerSnapshot.address}</p>}
              </div>
            )}
            <div className="flex gap-6 text-xs text-gray-500 mb-6">
              <div><p className="font-semibold text-gray-700 mb-0.5">Issue Date</p><p>{formatDate(invoice.createdAt)}</p></div>
              {invoice.dueDate && <div><p className="font-semibold text-gray-700 mb-0.5">Due Date</p><p>{formatDate(invoice.dueDate)}</p></div>}
            </div>
            {/* Items table */}
            <table className="w-full mb-6">
              <thead>
                <tr style={{ background: "#f1f5f9" }}>
                  <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500 rounded-l-lg">Item</th>
                  <th className="text-center px-3 py-2 text-xs font-semibold text-gray-500">Qty</th>
                  <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500">Price</th>
                  <th className="text-right px-3 py-2 text-xs font-semibold text-gray-500 rounded-r-lg">Total</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td className="px-3 py-2.5">{item.name}</td>
                    <td className="px-3 py-2.5 text-center text-gray-500">{item.quantity}</td>
                    <td className="px-3 py-2.5 text-right text-gray-500">{formatCurrency(item.price)}</td>
                    <td className="px-3 py-2.5 text-right font-medium">{formatCurrency(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* Totals */}
            <div className="flex justify-end">
              <div className="w-56 space-y-2 text-sm">
                <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{formatCurrency(invoice.subtotal)}</span></div>
                {invoice.tax > 0 && <div className="flex justify-between text-gray-500"><span>Tax ({invoice.tax}%)</span><span>{formatCurrency(invoice.taxAmount)}</span></div>}
                {invoice.discount > 0 && <div className="flex justify-between text-gray-500"><span>Discount</span><span>-{formatCurrency(invoice.discount)}</span></div>}
                <div className="flex justify-between font-bold text-base pt-2" style={{ borderTop: "2px solid #e2e8f0" }}>
                  <span>Total</span><span className="text-blue-600">{formatCurrency(invoice.totalAmount)}</span>
                </div>
              </div>
            </div>
            {invoice.notes && (
              <div className="mt-6 pt-4" style={{ borderTop: "1px solid #e2e8f0" }}>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Notes</p>
                <p className="text-gray-500 text-xs">{invoice.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [filterStatus, setFilterStatus] = useState("");
  const [printInvoice, setPrintInvoice] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchInvoices = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await API.get("/invoices", { params: { page, limit: 10, status: filterStatus || undefined } });
      setInvoices(res.data.data);
      setPagination(res.data.pagination);
    } catch { toast.error("Failed to load invoices"); }
    finally { setLoading(false); }
  }, [filterStatus]);

  useEffect(() => { fetchInvoices(1); }, [fetchInvoices]);

  useEffect(() => {
    API.get("/customers", { params: { limit: 100 } }).then(r => setCustomers(r.data.data)).catch(() => {});
  }, []);

  const updateItem = (i, field, value) => {
    const updated = [...form.items];
    updated[i] = { ...updated[i], [field]: value };
    setForm({ ...form, items: updated });
  };

  const handleCreate = async () => {
    const validItems = form.items.filter(it => it.name && it.price);
    if (!validItems.length) { toast.error("Add at least one item"); return; }
    setSaving(true);
    try {
      await API.post("/invoices", { ...form, items: validItems });
      toast.success("Invoice created");
      setModal(false);
      setForm(EMPTY_FORM);
      fetchInvoices(1);
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setSaving(false); }
  };

  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      await API.put(`/invoices/${id}`, { status });
      toast.success("Status updated");
      fetchInvoices(pagination.page);
    } catch { toast.error("Update failed"); }
    finally { setUpdatingId(null); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this invoice?")) return;
    try {
      await API.delete(`/invoices/${id}`);
      toast.success("Invoice deleted");
      fetchInvoices(pagination.page);
    } catch { toast.error("Delete failed"); }
  };

  const viewInvoice = async (id) => {
    try {
      const res = await API.get(`/invoices/${id}`);
      setPrintInvoice(res.data.data);
    } catch { toast.error("Failed to load invoice"); }
  };

  // Calculate totals
  const subtotal = form.items.reduce((s, it) => s + (Number(it.price) * Number(it.quantity) || 0), 0);
  const taxAmount = (subtotal * Number(form.tax)) / 100;
  const total = subtotal + taxAmount - Number(form.discount);

  return (
    <Layout title="Invoices">
      {printInvoice && <InvoicePrint invoice={printInvoice} onClose={() => setPrintInvoice(null)} />}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>Invoices</h2>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>{pagination.total} total invoices</p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <select className="input-base max-w-[150px] py-2" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <button onClick={() => { setForm(EMPTY_FORM); setModal(true); }} className="btn-primary">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            New Invoice
          </button>
        </div>
      </div>

      <div className="card overflow-x-auto">
        {loading ? <Loader fullPage /> : invoices.length === 0 ? (
          <div className="py-16 text-center" style={{ color: "var(--text-muted)" }}>
            <svg className="w-12 h-12 mx-auto mb-3 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p>No invoices found</p>
          </div>
        ) : (
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                {["Invoice #", "Customer", "Amount", "Status", "Due Date", "Created", ""].map(h => (
                  <th key={h} className="th-cell pb-3 pr-4 text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv, i) => (
                <motion.tr key={inv._id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }} className="table-row">
                  <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-accent">{inv.invoiceNumber}</td>
                  <td className="py-3.5 pr-4" style={{ color: "var(--text-primary)" }}>{inv.customer?.name || inv.customerSnapshot?.name || "—"}</td>
                  <td className="py-3.5 pr-4 font-semibold text-green-400">{formatCurrency(inv.totalAmount)}</td>
                  <td className="py-3.5 pr-4">
                    <select className="text-xs rounded px-2 py-1 outline-none focus:ring-1 focus:ring-accent"
                      style={{ background: "transparent", border: "1px solid var(--border)", color: "var(--text-primary)" }}
                      value={inv.status}
                      onChange={e => updateStatus(inv._id, e.target.value)}
                      disabled={updatingId === inv._id}>
                      {STATUS_OPTIONS.map(s => <option key={s} value={s} style={{ background: "var(--bg-secondary)" }}>{s}</option>)}
                    </select>
                  </td>
                  <td className="py-3.5 pr-4 text-xs" style={{ color: "var(--text-muted)" }}>{inv.dueDate ? formatDate(inv.dueDate) : "—"}</td>
                  <td className="py-3.5 pr-4 text-xs" style={{ color: "var(--text-muted)" }}>{formatDate(inv.createdAt)}</td>
                  <td className="py-3.5">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => viewInvoice(inv._id)} className="btn-ghost py-1 px-2 text-xs">View</button>
                      <button onClick={() => handleDelete(inv._id)} className="btn-danger py-1 px-2 text-xs">Delete</button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {pagination.pages > 1 && (
        <div className="flex justify-end gap-2 mt-4">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => fetchInvoices(p)}
              className={`w-8 h-8 rounded-lg text-sm transition ${p === pagination.page ? "bg-accent text-white" : "btn-ghost"}`}>{p}</button>
          ))}
        </div>
      )}

      {/* Create Invoice Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Create Invoice">
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
          <div>
            <label className="text-xs mb-1.5 block" style={{ color: "var(--text-muted)" }}>Customer</label>
            <select className="input-base" value={form.customerId} onChange={e => setForm({ ...form, customerId: e.target.value })}>
              <option value="">Select customer (optional)</option>
              {customers.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs" style={{ color: "var(--text-muted)" }}>Line Items</label>
              <button className="text-xs text-accent hover:underline"
                onClick={() => setForm({ ...form, items: [...form.items, { name: "", quantity: 1, price: "" }] })}>
                + Add item
              </button>
            </div>
            <div className="space-y-2">
              {form.items.map((item, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-center">
                  <input className="input-base col-span-6 py-2 text-xs" placeholder="Item name"
                    value={item.name} onChange={e => updateItem(i, "name", e.target.value)} />
                  <input className="input-base col-span-2 py-2 text-xs" type="number" placeholder="Qty" min="1"
                    value={item.quantity} onChange={e => updateItem(i, "quantity", e.target.value)} />
                  <input className="input-base col-span-3 py-2 text-xs" type="number" placeholder="Price"
                    value={item.price} onChange={e => updateItem(i, "price", e.target.value)} />
                  <button className="col-span-1 text-red-400 hover:text-red-300"
                    onClick={() => setForm({ ...form, items: form.items.filter((_, j) => j !== i) })}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs mb-1.5 block" style={{ color: "var(--text-muted)" }}>Tax %</label>
              <input className="input-base" type="number" min="0" max="100" value={form.tax}
                onChange={e => setForm({ ...form, tax: e.target.value })} />
            </div>
            <div>
              <label className="text-xs mb-1.5 block" style={{ color: "var(--text-muted)" }}>Discount (₹)</label>
              <input className="input-base" type="number" min="0" value={form.discount}
                onChange={e => setForm({ ...form, discount: e.target.value })} />
            </div>
            <div>
              <label className="text-xs mb-1.5 block" style={{ color: "var(--text-muted)" }}>Due Date</label>
              <input className="input-base" type="date" value={form.dueDate}
                onChange={e => setForm({ ...form, dueDate: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="text-xs mb-1.5 block" style={{ color: "var(--text-muted)" }}>Notes</label>
            <input className="input-base" placeholder="Payment terms, bank details..." value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })} />
          </div>

          {/* Live total preview */}
          <div className="rounded-lg p-3 text-sm space-y-1" style={{ background: "rgba(59,130,246,0.05)", border: "1px solid rgba(59,130,246,0.15)" }}>
            <div className="flex justify-between" style={{ color: "var(--text-muted)" }}><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
            {Number(form.tax) > 0 && <div className="flex justify-between" style={{ color: "var(--text-muted)" }}><span>Tax ({form.tax}%)</span><span>{formatCurrency(taxAmount)}</span></div>}
            {Number(form.discount) > 0 && <div className="flex justify-between" style={{ color: "var(--text-muted)" }}><span>Discount</span><span>-{formatCurrency(Number(form.discount))}</span></div>}
            <div className="flex justify-between font-bold pt-1" style={{ borderTop: "1px solid var(--border)", color: "var(--text-primary)" }}>
              <span>Total</span><span className="text-accent">{formatCurrency(total)}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-5">
          <button onClick={() => setModal(false)} className="btn-ghost flex-1 justify-center">Cancel</button>
          <button onClick={handleCreate} disabled={saving} className="btn-primary flex-1 justify-center">
            {saving ? "Creating..." : "Create Invoice"}
          </button>
        </div>
      </Modal>
    </Layout>
  );
}
