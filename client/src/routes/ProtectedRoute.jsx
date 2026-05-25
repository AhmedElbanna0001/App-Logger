import { Navigate, useLocation } from "react-router-dom";
import { LoadingState } from "../components/ui/LoadingState.jsx";
import { useAuth } from "../hooks/useAuth.js";

export function ProtectedRoute({ children }) {
  const location = useLocation();
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingState label="Loading your workspace..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
