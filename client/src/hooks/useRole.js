import { useAuth } from "../context/AuthContext";

export function useRole() {
  const { user } = useAuth();
  return {
    role: user?.role ?? "user",
    isAdmin: user?.role === "admin",
    isUser: user?.role === "user",
  };
}
