import { useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import Layout from "../../components/layout/Layout";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import API from "../../services/api";

function Section({ title, sub, children }) {
  return (
    <div className="card mb-4">
      <div className="mb-5" style={{ borderBottom: "1px solid var(--border)", paddingBottom: "1rem" }}>
        <h3 className="font-semibold" style={{ color: "var(--text-primary)" }}>{title}</h3>
        {sub && <p className="text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export default function Settings() {
  const { user, login } = useAuth();
  const { theme, toggle } = useTheme();

  const [profile, setProfile] = useState({ name: user?.name || "", email: user?.email || "" });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const handleUpdateProfile = async () => {
    if (!profile.name || !profile.email) { toast.error("Name and email are required"); return; }
    setSavingProfile(true);
    try {
      const res = await API.put("/profile", profile);
      const token = localStorage.getItem("token");
      login(token, res.data.user);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally { setSavingProfile(false); }
  };

  const handleChangePassword = async () => {
    if (!passwords.currentPassword || !passwords.newPassword) { toast.error("All fields are required"); return; }
    if (passwords.newPassword !== passwords.confirmPassword) { toast.error("New passwords don't match"); return; }
    if (passwords.newPassword.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    setSavingPassword(true);
    try {
      await API.put("/profile/change-password", {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success("Password changed successfully");
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Change failed");
    } finally { setSavingPassword(false); }
  };

  return (
    <Layout title="Settings">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl">

        <div className="mb-6">
          <h2 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>Settings</h2>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Manage your account and preferences</p>
        </div>

        {/* Profile */}
        <Section title="Profile" sub="Update your name and email address">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-full bg-accent/20 text-accent text-xl font-bold flex items-center justify-center uppercase flex-shrink-0">
              {user?.name?.[0]}
            </div>
            <div>
              <p className="font-medium" style={{ color: "var(--text-primary)" }}>{user?.name}</p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>{user?.email}</p>
              <span className="text-xs px-2 py-0.5 rounded-full mt-1 inline-block capitalize"
                style={{ background: "rgba(59,130,246,0.1)", color: "#60a5fa" }}>{user?.role}</span>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs mb-1.5 block" style={{ color: "var(--text-muted)" }}>Full Name</label>
              <input className="input-base" value={profile.name}
                onChange={e => setProfile({ ...profile, name: e.target.value })} />
            </div>
            <div>
              <label className="text-xs mb-1.5 block" style={{ color: "var(--text-muted)" }}>Email Address</label>
              <input className="input-base" type="email" value={profile.email}
                onChange={e => setProfile({ ...profile, email: e.target.value })} />
            </div>
          </div>
          <button onClick={handleUpdateProfile} disabled={savingProfile} className="btn-primary mt-5">
            {savingProfile ? "Saving..." : "Save Profile"}
          </button>
        </Section>

        {/* Password */}
        <Section title="Change Password" sub="Use a strong password you haven't used before">
          <div className="space-y-4">
            {[
              { label: "Current Password", key: "currentPassword", placeholder: "Enter current password" },
              { label: "New Password", key: "newPassword", placeholder: "Min. 6 characters" },
              { label: "Confirm New Password", key: "confirmPassword", placeholder: "Repeat new password" },
            ].map(({ label, key, placeholder }) => (
              <div key={key}>
                <label className="text-xs mb-1.5 block" style={{ color: "var(--text-muted)" }}>{label}</label>
                <input className="input-base" type="password" placeholder={placeholder}
                  value={passwords[key]}
                  onChange={e => setPasswords({ ...passwords, [key]: e.target.value })} />
              </div>
            ))}
          </div>
          {passwords.newPassword && passwords.confirmPassword && passwords.newPassword !== passwords.confirmPassword && (
            <p className="text-xs mt-2" style={{ color: "#f87171" }}>Passwords do not match</p>
          )}
          <button onClick={handleChangePassword} disabled={savingPassword} className="btn-primary mt-5">
            {savingPassword ? "Updating..." : "Change Password"}
          </button>
        </Section>

        {/* Appearance */}
        <Section title="Appearance" sub="Customize how BizDash looks">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>Theme</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>Currently using {theme} mode</p>
            </div>
            <button onClick={toggle} className="btn-ghost flex items-center gap-2">
              {theme === "dark" ? (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                  Switch to Light
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
                  Switch to Dark
                </>
              )}
            </button>
          </div>
        </Section>

        {/* Danger zone */}
        <Section title="Danger Zone" sub="Irreversible account actions">
          <div className="flex items-center justify-between p-4 rounded-lg" style={{ border: "1px solid rgba(239,68,68,0.2)", background: "rgba(239,68,68,0.04)" }}>
            <div>
              <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>Delete Account</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>Permanently remove your account and all data</p>
            </div>
            <button className="btn-danger text-xs py-2 px-3" onClick={() => toast.error("Please contact support to delete your account")}>
              Delete Account
            </button>
          </div>
        </Section>

      </motion.div>
    </Layout>
  );
}
