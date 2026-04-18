import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import Layout from "../../components/layout/Layout";
import Modal from "../../components/ui/Modal";
import Loader from "../../components/ui/Loader";
import Button from "../../components/ui/Button";
import API from "../../services/api";
import { formatCurrency } from "../../utils/formatCurrency";

const EMPTY_FORM = { name: "", description: "", price: "", quantity: "", category: "" };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const fetchProducts = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await API.get("/products", { params: { page, limit: 10, search: search || undefined } });
      setProducts(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { fetchProducts(1); }, [fetchProducts]);

  const openAdd = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true); };
  const openEdit = (p) => {
    setEditing(p);
    setForm({ name: p.name, description: p.description, price: p.price, quantity: p.quantity, category: p.category });
    setModal(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.price) { toast.error("Name and price are required"); return; }
    setSaving(true);
    try {
      if (editing) {
        await API.put(`/products/${editing._id}`, form);
        toast.success("Product updated");
      } else {
        await API.post("/products", form);
        toast.success("Product added");
      }
      setModal(false);
      fetchProducts(pagination.page);
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    setDeleting(id);
    try {
      await API.delete(`/products/${id}`);
      toast.success("Product deleted");
      fetchProducts(pagination.page);
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <Layout title="Products">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold">Products</h2>
          <p className="text-sm text-gray-400">{pagination.total} items in inventory</p>
        </div>
        <div className="flex gap-3">
          <input
            className="input-base max-w-xs"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button onClick={openAdd}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Product
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-x-auto">
        {loading ? (
          <Loader fullPage />
        ) : products.length === 0 ? (
          <div className="py-16 text-center text-gray-500">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <p>No products found</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b border-white/5 text-xs uppercase tracking-wide">
                <th className="pb-3 pr-4">Name</th>
                <th className="pb-3 pr-4">Category</th>
                <th className="pb-3 pr-4">Price</th>
                <th className="pb-3 pr-4">Qty</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p, i) => (
                <motion.tr
                  key={p._id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="border-b border-white/5 hover:bg-white/2 transition"
                >
                  <td className="py-3.5 pr-4 font-medium">{p.name}</td>
                  <td className="py-3.5 pr-4 text-gray-400">{p.category || "—"}</td>
                  <td className="py-3.5 pr-4 text-green-400 font-medium">{formatCurrency(p.price)}</td>
                  <td className="py-3.5 pr-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${p.quantity < 5 ? "bg-red-500/15 text-red-400" : "bg-white/5 text-gray-300"}`}>
                      {p.quantity}
                    </span>
                  </td>
                  <td className="py-3.5 text-right flex items-center justify-end gap-2">
                    <Button variant="ghost" onClick={() => openEdit(p)} className="py-1 px-2 text-xs">
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => handleDelete(p._id)}
                      disabled={deleting === p._id}
                      className="py-1 px-2 text-xs"
                    >
                      {deleting === p._id ? "..." : "Delete"}
                    </Button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-end gap-2 mt-4">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => fetchProducts(p)}
              className={`w-8 h-8 rounded-lg text-sm transition ${p === pagination.page ? "bg-accent text-white" : "bg-white/5 text-gray-400 hover:bg-white/10"}`}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? "Edit Product" : "Add Product"}>
        <div className="space-y-4">
          {[
            { label: "Product Name *", key: "name", placeholder: "e.g. iPhone 15 Pro" },
            { label: "Category", key: "category", placeholder: "e.g. Electronics" },
            { label: "Description", key: "description", placeholder: "Optional description" },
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
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Price (₹) *</label>
              <input
                className="input-base"
                type="number"
                min="0"
                placeholder="0.00"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Quantity *</label>
              <input
                className="input-base"
                type="number"
                min="0"
                placeholder="0"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
            </div>
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <Button variant="ghost" onClick={() => setModal(false)} className="flex-1 justify-center">Cancel</Button>
          <Button onClick={handleSave} disabled={saving} className="flex-1 justify-center">
            {saving ? "Saving..." : editing ? "Update" : "Add Product"}
          </Button>
        </div>
      </Modal>
    </Layout>
  );
}
