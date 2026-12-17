import {
  Form,
  Link,
  useActionData,
  useNavigation,
} from "react-router";

import { API_URL } from "../constants/settings";

// Register only creates the account. It does NOT log the user in.
export const registerAction = async ({ request }) => {
  const formData = await request.formData();
  const name = formData.get("name");
  const email = formData.get("email");
  const password = formData.get("password");

  // const response = await fetch("/api/auth/register", {
  //   method: "POST",
  //   headers: { "Content-Type": "application/json" },
  //   credentials: "include",
  //   body: JSON.stringify({ name, email, password }),
  // });

  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ name, email, password }),
  });

  const body = await response.json();

  if (!response.ok) {
    return { error: body.message || "Registration failed" };
  }

  return { ok: true, message: body.message || "Registered successfully" };
};

const Register = () => {
  const actionData = useActionData();
  const navigation = useNavigation();

  const submitting = navigation.state === "submitting";

  return (
    <div>
      <h1>Register</h1>

      {actionData?.ok ? (
        <div>
          <p>{actionData.message}</p>
          <Link to="/login">Go to Login</Link>
        </div>
      ) : (
        <Form method="post">
          <div>
            <label htmlFor="name">Name</label>
            <br />
            <input id="name" name="name" type="text" required />
          </div>

          <div>
            <label htmlFor="email">Email</label>
            <br />
            <input id="email" name="email" type="email" required />
          </div>

          <div>
            <label htmlFor="password">Password</label>
            <br />
            <input
              id="password"
              name="password"
              type="password"
              minLength={6}
              required
            />
          </div>

          {actionData?.error && <p>{actionData.error}</p>}

          <button type="submit" disabled={submitting}>
            {submitting ? "Registering..." : "Register"}
          </button>
        </Form>
      )}

      <p>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
};

export default Register;
