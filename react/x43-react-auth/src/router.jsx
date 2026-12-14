import { createBrowserRouter } from "react-router";

// layouts
import Root from "./layouts/Root";
import Guest from "./layouts/Guest";
import Protected from "./layouts/Protected";

// pages
import Home from "./pages/Home";
import Login, { loginAction } from "./pages/Login";
import Register, { registerAction } from "./pages/Register";
import Dashboard, { dashboardLoader } from "./pages/Dashboard";

// components
import RouteError from "./components/RouteError";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    HydrateFallback: () => <p>Loading...</p>,
    errorElement: <RouteError />,
    children: [
      {
        index: true,
        Component: Home,
      },
      {
        // guest-only pages (login / register)
        Component: Guest,
        children: [
          {
            path: "login",
            Component: Login,
            action: loginAction,
          },
          {
            path: "register",
            Component: Register,
            action: registerAction,
          },
        ],
      },
      {
        // private pages
        path: "dashboard",
        Component: Protected,
        children: [
          {
            index: true,
            Component: Dashboard,
            loader: dashboardLoader,
          },
        ],
      },
    ],
  },
]);
