import { Link, useRouteError } from "react-router";

const RouteError = () => {
  const error = useRouteError();

  return (
    <div>
      <h1>Something went wrong</h1>
      <p>{error?.message || "Unexpected error"}</p>
      <Link to="/">Back to Home</Link>
    </div>
  );
};

export default RouteError;
