import {
  redirect,
  useLoaderData,
  useNavigation,
} from "react-router";
import { useAuth } from "../contexts/AuthContext";

import { API_URL } from "../constants/settings";

// Data-mode loader: the cookie is sent automatically (credentials: "include").
// If the API rejects us, send the user to /login.
export const dashboardLoader = async () => {
    
  // const response = await fetch("/api/demo/protected", {
  //   credentials: "include",
  // });
  const response = await fetch(`${API_URL}/api/demo/protected`, {
    credentials: "include",
  });

  if (response.status === 401) {
    return redirect("/login");
  }

  if (!response.ok) {
    throw new Response("Failed to load dashboard", { status: 500 });
  }

  const body = await response.json();

  return { apiUser: body.data.user };
};

const Dashboard = () => {
  const { apiUser } = useLoaderData();
  const { user } = useAuth();
  const navigation = useNavigation();

  if (navigation.state === "loading") {
    return <p>Loading dashboard...</p>;
  }

  return (
    <div>
      <h1>Dashboard</h1>
      <p>This page is protected.</p>

      <p>
        Hello, <strong>{user?.name}</strong> ({user?.email})
      </p>

      <p>
        The loader called <code>GET /api/demo/protected</code> and got user id:{" "}
        <strong>{apiUser?.id}</strong>
      </p>

      <p>Try pressing F5 — you are still logged in.</p>
    </div>
  );
};

export default Dashboard;
