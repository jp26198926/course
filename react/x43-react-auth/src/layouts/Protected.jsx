import { Navigate, Outlet } from "react-router";
import { useAuth } from "../contexts/AuthContext";

// Layout for private pages.
// Wait for session restore before deciding, so a page refresh (F5)
// does not send us to /login before /api/auth/me answers.
const Protected = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <p>Loading...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default Protected;
