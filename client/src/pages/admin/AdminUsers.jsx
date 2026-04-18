import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import Layout from "../../components/layout/Layout";
import Loader from "../../components/ui/Loader";
import API from "../../services/api";
import { formatCurrency, formatDate } from "../../utils/formatCurrency";
import { useAuth } from "../../context/AuthContext";

const ROLE_STYLE = {
  admin: { bg: "rgba(251,191,36,0.12)", color: "#fbbf24" },
  user:  { bg: "rgba(59,130,246,0.12)",  color: "#60a5fa" },
};

function StatCard({ label, value, accent }) {
  return (
    <div className="card">
      <p className="text-sm mb-1" style={{ color: "var(--text-muted)" }}>{label}</p>
      <p className="text-2xl font-bold" style={{ color: accent || "var(--text-primary)" }}>{value}</p>
    </div>
  );
}

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers]         = useState([]);
  const [stats, setStats]         = useState(null);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchAll = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const [uRes, sRes] = await Promise.all([
        API.get("/admin/users", { params: { page, limit: 15, search: search || undefined } }),
        API.get("/admin/stats"),
      ]);
      setUsers(uRes.data.data);
      setPagination(uRes.data.pagination);
      setStats(sRes.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { fetchAll(1); }, [fetchAll]);

  const handleRole = async (userId, role) => {
    setUpdatingId(userId);
    try {
      await API.put(`/admin/users/${userId}/role`, { role });
      toast.success(`Role changed to "${role}"`);
      fetchAll(pagination.page);
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally { setUpdatingId(null); }
  };

  const handleDelete = async (userId, name) => {
    if (!window.confirm(`Delete "${name}" and ALL their data? This is irreversible.`)) return;
    setDeletingId(userId);
    try {
      await API.delete(`/admin/users/${userId}`);
      toast.success("User deleted");
      fetchAll(pagination.page);
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    } finally { setDeletingId(null); }
  };

  return (
    <Layout title="User Management">

      {/* Platform Stats */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard label="Total Users"       value={stats.totalUsers} />
          <StatCard label="Total Orders"      value={stats.totalOrders}  accent="#60a5fa" />
          <StatCard label="Total Products"    value={stats.totalProducts} accent="#a78bfa" />
          <StatCard label="Platform Revenue"  value={formatCurrency(stats.totalRevenue)} accent="#34d399" />
        </div>
      )}

      {/* Admin badge + search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <h2 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>All Users</h2>
            <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
              style={{ background: "rgba(251,191,36,0.12)", color: "#fbbf24" }}>
              Admin Panel
            </span>
          </div>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            {pagination.total} registered accounts
          </p>
        </div>
        <input
          className="input-base max-w-xs"
          placeholder="Search by name or email…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="card overflow-x-auto">
        {loading ? (
          <Loader fullPage />
        ) : users.length === 0 ? (
          <div className="py-16 text-center" style={{ color: "var(--text-muted)" }}>No users found</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                {["User", "Email", "Role", "Joined", "Actions"].map(h => (
                  <th key={h} className="th-cell pb-3 pr-4 text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => {
                const isSelf = u._id === me?.id;
                const rs = ROLE_STYLE[u.role] || ROLE_STYLE.user;
                return (
                  <motion.tr key={u._id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="table-row">

                    {/* Avatar + Name */}
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold uppercase flex-shrink-0"
                          style={{ background: "rgba(59,130,246,0.15)", color: "#60a5fa" }}>
                          {u.name?.[0]}
                        </div>
                        <p className="font-medium" style={{ color: "var(--text-primary)" }}>
                          {u.name}
                          {isSelf && (
                            <span className="ml-1.5 text-xs" style={{ color: "var(--text-muted)" }}>(you)</span>
                          )}
                        </p>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="py-3.5 pr-4" style={{ color: "var(--text-muted)" }}>{u.email}</td>

                    {/* Role — dropdown for others, badge for self */}
                    <td className="py-3.5 pr-4">
                      {isSelf ? (
                        <span className="text-xs px-2.5 py-1 rounded-full font-semibold capitalize"
                          style={{ background: rs.bg, color: rs.color }}>{u.role}</span>
                      ) : (
                        <select
                          className="text-xs rounded-lg px-2 py-1 outline-none font-semibold capitalize cursor-pointer"
                          style={{ background: rs.bg, color: rs.color, border: "none" }}
                          value={u.role}
                          disabled={updatingId === u._id}
                          onChange={e => handleRole(u._id, e.target.value)}
                        >
                          <option value="user"  style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}>user</option>
                          <option value="admin" style={{ background: "var(--bg-secondary)", color: "var(--text-primary)" }}>admin</option>
                        </select>
                      )}
                    </td>

                    {/* Joined */}
                    <td className="py-3.5 pr-4 text-xs" style={{ color: "var(--text-muted)" }}>
                      {formatDate(u.createdAt)}
                    </td>

                    {/* Delete */}
                    <td className="py-3.5">
                      {!isSelf ? (
                        <button
                          onClick={() => handleDelete(u._id, u.name)}
                          disabled={deletingId === u._id}
                          className="btn-danger py-1 px-3 text-xs"
                        >
                          {deletingId === u._id ? "Deleting…" : "Delete"}
                        </button>
                      ) : (
                        <span className="text-xs" style={{ color: "var(--text-muted)" }}>—</span>
                      )}
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-end gap-2 mt-4">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => fetchAll(p)}
              className={`w-8 h-8 rounded-lg text-sm transition ${
                p === pagination.page ? "bg-accent text-white" : "btn-ghost"
              }`}>
              {p}
            </button>
          ))}
        </div>
      )}
    </Layout>
  );
}
