import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "../App";

afterEach(() => cleanup());

describe("App", () => {
  it("shows privacy page from navigation", async () => {
    render(<App />);
    await userEvent.click(screen.getAllByRole("button", { name: "Privacy" })[0]);
    expect(screen.getByRole("heading", { name: /your photo stays local/i })).toBeInTheDocument();
  });

  it("opens upload flow from the primary CTA", async () => {
    render(<App />);
    await userEvent.click(screen.getAllByRole("button", { name: /analyze my colors/i })[0]);
    expect(screen.getByRole("heading", { name: /start with a clear, neutral photo/i })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /got it, continue/i }));
    expect(screen.getByRole("heading", { name: /upload a clear photo/i })).toBeInTheDocument();
  });
});
