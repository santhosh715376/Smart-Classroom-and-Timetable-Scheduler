import useAuthStore from "../store/useAuthStore";
import { Navigate } from "react-router-dom";

/**
 * ProtectedRoute — redirects to /login if not authenticated,
 * redirects to /unauthorized if authenticated but wrong role.
 *
 * Usage:
 *   <ProtectedRoute roles={["admin"]}> ... </ProtectedRoute>
 *   <ProtectedRoute> ... </ProtectedRoute>  ← any logged-in user
 */
export default function ProtectedRoute({ children, roles }) {
  const { token, user } = useAuthStore();

  if (!token) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/unauthorized" replace />;

  return children;
}