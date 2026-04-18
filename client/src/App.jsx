import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Dashboard from "./pages/dashboard/Dashboard";
import Products from "./pages/products/Products";
import Orders from "./pages/orders/Orders";
import Customers from "./pages/customers/Customers";
import Invoices from "./pages/invoices/Invoices";
import Settings from "./pages/settings/Settings";
import ActivityLog from "./pages/activity/ActivityLog";
import AdminUsers from "./pages/admin/AdminUsers";
import PrivateRoute from "./routes/PrivateRoute";
import AdminRoute from "./routes/AdminRoute";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* All logged-in users */}
        {[
          { path: "/", element: <Dashboard /> },
          { path: "/products", element: <Products /> },
          { path: "/orders", element: <Orders /> },
          { path: "/customers", element: <Customers /> },
          { path: "/invoices", element: <Invoices /> },
          { path: "/activity", element: <ActivityLog /> },
          { path: "/settings", element: <Settings /> },
        ].map(({ path, element }) => (
          <Route key={path} path={path} element={<PrivateRoute>{element}</PrivateRoute>} />
        ))}

        {/* Admin only */}
        <Route
          path="/admin/users"
          element={<AdminRoute><AdminUsers /></AdminRoute>}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
