import { Navigate, Outlet } from "react-router";
import { useAuth } from "../contexts/AuthContext";

// Layout for login / register pages.
// If we are already logged in, go straight to the dashboard.
const Guest = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <p>Loading...</p>;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default Guest;
