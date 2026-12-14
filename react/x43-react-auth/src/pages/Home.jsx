import { Link } from "react-router";
import { useAuth } from "../contexts/AuthContext";

const Home = () => {
  const { user } = useAuth();

  return (
    <div>
      <h1>43-react-auth</h1>
      <p>Secure login with httpOnly cookies and React Router data mode.</p>

      {user ? (
        <p>
          Welcome back, {user.name}. Go to <Link to="/dashboard">Dashboard</Link>.
        </p>
      ) : (
        <p>
          <Link to="/login">Login</Link>
          {" or "}
          <Link to="/register">Register</Link>
        </p>
      )}
    </div>
  );
};

export default Home;
