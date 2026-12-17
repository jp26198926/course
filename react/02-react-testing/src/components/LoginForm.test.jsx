import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { test, expect, vi, describe, it} from "vitest";
import LoginForm from "./LoginForm";

// test("sends the typed email when log in is clicked", async() => {
//     const user = userEvent.setup();
//     const handleLogin = vi.fn();
//     render(<LoginForm onLogin={handleLogin} />)

//     await user.type(screen.getByLabelText("Email"), "jaypee@email.com");
//     await user.click(screen.getByRole("button", { name: "Log In" }));

//     expect(handleLogin).toHaveBeenCalledWith("jaypee@email.com");
// })

/*
vi.fn() stands in for the real login function, so no server is needed.
getByLabelText("Email") finds the input through its label.
user.type types one character at a time, like a real person.
toHaveBeenCalledWith checks what the form sent.
*/

describe("Login Form", () => {
    it("should display the Login button", () => {
        render(<LoginForm />);

        expect(screen.getByRole("button", { name: "Log In"})).toBeInTheDocument();
    })

    it("should send the typed email when login is clicked", async() => {
        const user = userEvent.setup();
        const handleLogin = vi.fn();
        render(<LoginForm onLogin={handleLogin} />)

        await user.type(screen.getByLabelText("Email"), "jaypee@email.com");
        await user.click(screen.getByRole("button", { name: "Log In" }));

        expect(handleLogin).toHaveBeenCalledWith("jaypee@email.com");
    });
})