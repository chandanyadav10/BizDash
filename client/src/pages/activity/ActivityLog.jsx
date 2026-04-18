import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import Layout from "../../components/layout/Layout";
import Loader from "../../components/ui/Loader";
import API from "../../services/api";
import { formatDate } from "../../utils/formatCurrency";

const ENTITY_COLORS = {
  product:  { bg: "rgba(139,92,246,0.1)",  text: "#a78bfa" },
  order:    { bg: "rgba(59,130,246,0.1)",  text: "#60a5fa" },
  customer: { bg: "rgba(245,158,11,0.1)",  text: "#fbbf24" },
  invoice:  { bg: "rgba(16,185,129,0.1)",  text: "#34d399" },
  profile:  { bg: "rgba(236,72,153,0.1)",  text: "#f472b6" },
  auth:     { bg: "rgba(107,114,128,0.1)", text: "#9ca3af" },
};

const ENTITY_ICONS = {
  product:  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>,
  order:    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>,
  customer: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
  invoice:  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
  profile:  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /></svg>,
  auth:     <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>,
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(dateStr);
}

// Group logs by date
function groupByDate(logs) {
  const groups = {};
  logs.forEach(log => {
    const dateKey = new Date(log.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
    if (!groups[dateKey]) groups[dateKey] = [];
    groups[dateKey].push(log);
  });
  return groups;
}

export default function ActivityLog() {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [filterEntity, setFilterEntity] = useState("");

  const fetchLogs = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await API.get("/activity", { params: { page, limit: 30, entity: filterEntity || undefined } });
      setLogs(res.data.data);
      setPagination(res.data.pagination);
    } catch { toast.error("Failed to load activity log"); }
    finally { setLoading(false); }
  }, [filterEntity]);

  useEffect(() => { fetchLogs(1); }, [fetchLogs]);

  const grouped = groupByDate(logs);

  return (
    <Layout title="Activity Log">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>Activity Log</h2>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>{pagination.total} total actions recorded</p>
        </div>
        <select className="input-base max-w-[160px] py-2" value={filterEntity} onChange={e => setFilterEntity(e.target.value)}>
          <option value="">All Categories</option>
          {Object.keys(ENTITY_ICONS).map(e => <option key={e} value={e}>{e.charAt(0).toUpperCase() + e.slice(1)}</option>)}
        </select>
      </div>

      {loading ? (
        <Loader fullPage />
      ) : logs.length === 0 ? (
        <div className="card py-16 text-center" style={{ color: "var(--text-muted)" }}>
          <svg className="w-12 h-12 mx-auto mb-3 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p>No activity recorded yet</p>
          <p className="text-xs mt-1">Actions like creating products and orders will appear here</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([date, dateLogs]) => (
            <div key={date}>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
                  style={{ background: "rgba(255,255,255,0.06)", color: "var(--text-muted)" }}>{date}</span>
                <div className="flex-1 h-px" style={{ background: "var(--border)" }} />
              </div>

              <div className="card p-0 overflow-hidden">
                {dateLogs.map((log, i) => {
                  const colors = ENTITY_COLORS[log.entity] || ENTITY_COLORS.auth;
                  const icon = ENTITY_ICONS[log.entity] || ENTITY_ICONS.auth;
                  return (
                    <motion.div
                      key={log._id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="flex items-center gap-4 px-5 py-3.5"
                      style={{
                        borderBottom: i < dateLogs.length - 1 ? "1px solid var(--border)" : "none",
                      }}
                    >
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: colors.bg, color: colors.text }}>
                        {icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm" style={{ color: "var(--text-primary)" }}>{log.action}</p>
                        {log.entity && (
                          <span className="text-xs px-1.5 py-0.5 rounded capitalize"
                            style={{ background: colors.bg, color: colors.text }}>{log.entity}</span>
                        )}
                      </div>
                      <span className="text-xs flex-shrink-0" style={{ color: "var(--text-muted)" }}>
                        {timeAgo(log.createdAt)}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {pagination.pages > 1 && (
        <div className="flex justify-end gap-2 mt-4">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => fetchLogs(p)}
              className={`w-8 h-8 rounded-lg text-sm transition ${p === pagination.page ? "bg-accent text-white" : "btn-ghost"}`}>{p}</button>
          ))}
        </div>
      )}
    </Layout>
  );
}
