import { Navigate } from "react-router-dom";
import { LoadingState } from "../components/ui/LoadingState.jsx";
import { useAuth } from "../hooks/useAuth.js";

export function PublicRoute({ children }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingState label="Checking your session..." />;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return children;
}
