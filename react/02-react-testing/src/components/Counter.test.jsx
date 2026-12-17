import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {test, expect} from "vitest";
import Counter from "./Counter";

test("Adds one when clicked", async() => {
    const user = userEvent.setup();

    render(<Counter />);

    await user.click(screen.getByRole("button", { name: "Add"}));

    expect(screen.getByText("Count: 1")).toBeInTheDocument();
});

test("Reset to 0 when clicked", async() => {
    const user = userEvent.setup();

    render(<Counter />);

    await user.click(screen.getByRole("button", { name: "Add"}));
    await user.click(screen.getByRole("button", { name: "Add"}));
    expect(screen.getByText("Count: 2")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reset"}));

    expect(screen.getByText("Count: 0")).toBeInTheDocument();
})