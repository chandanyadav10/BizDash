import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: "#1e293b", color: "#fff", border: "1px solid rgba(255,255,255,0.1)" },
            success: { iconTheme: { primary: "#3b82f6", secondary: "#fff" } },
          }}
        />
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>
);
