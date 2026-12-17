import { render, screen } from "@testing-library/react";
import { test, expect } from "vitest";
import Greetings from "./Greetings";

test("Show the name", () => {
    render(<Greetings name="Jaypee" />);
    expect(screen.getByRole("heading")).toHaveTextContent("Jaypee");
});