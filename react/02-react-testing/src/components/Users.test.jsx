import { render, screen } from "@testing-library/react";
import { test, expect, vi, afterEach} from "vitest";
import Users from "./Users";

afterEach(() => vi.unstubAllGlobals());

test("Shows users from the API", async() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
        json: async () => {
            return [{id: 1, name: "Ben"}, {id: 2, name: "Jaypee"}]
        }
    }));

    render(<Users />);

    expect(await screen.findByText("Ben")).toBeInTheDocument();
})