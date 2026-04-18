import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import Layout from "../../components/layout/Layout";
import Modal from "../../components/ui/Modal";
import Loader from "../../components/ui/Loader";
import Button from "../../components/ui/Button";
import API from "../../services/api";
import { formatCurrency, formatDate } from "../../utils/formatCurrency";

const EMPTY_FORM = { name: "", email: "", phone: "", address: "" };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const fetchCustomers = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await API.get("/customers", { params: { page, limit: 10, search: search || undefined } });
      setCustomers(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error("Failed to load customers");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { fetchCustomers(1); }, [fetchCustomers]);

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true); };
  const openEdit = (c) => {
    setEditing(c);
    setForm({ name: c.name, email: c.email || "", phone: c.phone || "", address: c.address || "" });
    setModal(true);
  };

  const handleSave = async () => {
    if (!form.name) { toast.error("Name is required"); return; }
    setSaving(true);
    try {
      if (editing) {
        await API.put(`/customers/${editing._id}`, form);
        toast.success("Customer updated");
      } else {
        await API.post("/customers", form);
        toast.success("Customer added");
      }
      setModal(false);
      fetchCustomers(pagination.page);
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this customer?")) return;
    setDeleting(id);
    try {
      await API.delete(`/customers/${id}`);
      toast.success("Customer deleted");
      fetchCustomers(pagination.page);
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <Layout title="Customers">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold">Customers</h2>
          <p className="text-sm text-gray-400">{pagination.total} registered customers</p>
        </div>
        <div className="flex gap-3">
          <input
            className="input-base max-w-xs"
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button onClick={openAdd}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Customer
          </Button>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <Loader fullPage />
      ) : customers.length === 0 ? (
        <div className="card py-16 text-center text-gray-500">
          <svg className="w-12 h-12 mx-auto mb-3 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <p>No customers found</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {customers.map((c, i) => (
            <motion.div
              key={c._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent/20 text-accent flex items-center justify-center text-sm font-bold uppercase shrink-0">
                    {c.name[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium truncate">{c.name}</p>
                    <p className="text-xs text-gray-400 truncate">{c.email || "No email"}</p>
                  </div>
                </div>
              </div>

              <div className="text-xs text-gray-400 space-y-1 border-t border-white/5 pt-3">
                {c.phone && <p>📞 {c.phone}</p>}
                {c.address && <p>📍 {c.address}</p>}
                <div className="flex gap-4 pt-1">
                  <span>Orders: <span className="text-white">{c.totalOrders}</span></span>
                  <span>Spent: <span className="text-green-400">{formatCurrency(c.totalSpent)}</span></span>
                </div>
                <p className="text-gray-600">Since {formatDate(c.createdAt)}</p>
              </div>

              <div className="flex gap-2 pt-1">
                <Button variant="ghost" onClick={() => openEdit(c)} className="flex-1 justify-center py-1.5 text-xs">
                  Edit
                </Button>
                <Button
                  variant="danger"
                  onClick={() => handleDelete(c._id)}
                  disabled={deleting === c._id}
                  className="flex-1 justify-center py-1.5 text-xs"
                >
                  {deleting === c._id ? "..." : "Delete"}
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {pagination.pages > 1 && (
        <div className="flex justify-end gap-2 mt-4">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => fetchCustomers(p)}
              className={`w-8 h-8 rounded-lg text-sm transition ${p === pagination.page ? "bg-accent text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"}`}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? "Edit Customer" : "Add Customer"}>
        <div className="space-y-4">
          {[
            { label: "Full Name *", key: "name", placeholder: "e.g. Rahul Sharma" },
            { label: "Email", key: "email", placeholder: "rahul@example.com" },
            { label: "Phone", key: "phone", placeholder: "+91 98765 43210" },
            { label: "Address", key: "address", placeholder: "City, State" },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <label className="text-xs text-gray-400 mb-1.5 block">{label}</label>
              <input
                className="input-base"
                placeholder={placeholder}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </div>
          ))}
        </div>
        <div className="flex gap-3 mt-6">
          <Button variant="ghost" onClick={() => setModal(false)} className="flex-1 justify-center">Cancel</Button>
          <Button onClick={handleSave} disabled={saving} className="flex-1 justify-center">
            {saving ? "Saving..." : editing ? "Update" : "Add Customer"}
          </Button>
        </div>
      </Modal>
    </Layout>
  );
}
