import { Outlet } from "react-router";
import Nav from "../components/Nav";

const Root = () => {
  return (
    <>
      <Nav />
      <main>
        <Outlet />
      </main>
    </>
  );
};

export default Root;
