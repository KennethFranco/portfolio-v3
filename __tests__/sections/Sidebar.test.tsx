import { render, screen } from "@testing-library/react";
import { Sidebar } from "@/components/sections/Sidebar";

describe("Sidebar", () => {
  it("renders candidate name, title, and section nav links", () => {
    render(<Sidebar />);
    expect(screen.getByText(/Kenneth Franco/i)).toBeInTheDocument();
    expect(screen.getByText(/Software Engineer/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /02 — Experience/i })).toHaveAttribute(
      "href",
      "#experience"
    );
  });

  it("renders labeled social icon links", () => {
    render(<Sidebar />);
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      "https://github.com"
    );
    expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      "https://linkedin.com"
    );
    expect(screen.getByRole("link", { name: "Email" })).toHaveAttribute(
      "href",
      "mailto:hello@kennethfranco.com"
    );
  });
});
