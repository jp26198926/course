import { useEffect } from "react";
import {
  Form,
  Link,
  useActionData,
  useNavigation,
  useNavigate,
} from "react-router";
import { useAuth } from "../contexts/AuthContext";

import { API_URL } from "../constants/settings";

// React Router action: runs on <Form method="post"> submit.
// Cookies are set by the server; we only return the user for the UI.
export const loginAction = async ({ request }) => {
  const formData = await request.formData();
  const email = formData.get("email");
  const password = formData.get("password");

  // const response = await fetch("/api/auth/login", {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   credentials: "include",
  //   body: JSON.stringify({ email, password }),
  // });
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email, password }),
  });

  const body = await response.json();

  if (!response.ok) {
    return { error: body.message || "Login failed" };
  }

  return { ok: true, user: body.data.user };
};

const Login = () => {
  const actionData = useActionData();
  const navigation = useNavigation();
  const navigate = useNavigate();
  const { login } = useAuth();

  const submitting = navigation.state === "submitting";

  // When the action succeeds, save the user in context, then open the dashboard.
  useEffect(() => {
    if (actionData?.ok) {
      login(actionData.user);
      navigate("/dashboard");
    }
  }, [actionData, login, navigate]);

  return (
    <div>
      <h1>Login</h1>

      <Form method="post">
        <div>
          <label htmlFor="email">Email</label>
          <br />
          <input id="email" name="email" type="email" required />
        </div>

        <div>
          <label htmlFor="password">Password</label>
          <br />
          <input id="password" name="password" type="password" required />
        </div>

        {actionData?.error && <p>{actionData.error}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? "Logging in..." : "Login"}
        </button>
      </Form>

      <p>
        No account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
};

export default Login;
