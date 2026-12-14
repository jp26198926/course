import { Link, NavLink, useNavigate } from "react-router";
import { useAuth } from "../contexts/AuthContext";

const Nav = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <nav>
      <Link to="/">Home</Link>
      {" | "}
      <NavLink to="/dashboard">Dashboard</NavLink>
      {" | "}

      {user ? (
        <>
          <span> {user.name} </span>
          <button type="button" onClick={handleLogout}>
            Logout
          </button>
        </>
      ) : (
        <>
          <NavLink to="/login">Login</NavLink>
          {" | "}
          <NavLink to="/register">Register</NavLink>
        </>
      )}
    </nav>
  );
};

export default Nav;
