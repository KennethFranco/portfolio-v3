import { render, screen, fireEvent } from "@testing-library/react";
import Page from "@/app/page";

describe("Portfolio Main Page", () => {
  it("renders the classic view by default and toggles into terminal mode", () => {
    render(<Page />);
    expect(screen.getByText(/Kenneth Franco/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^terminal$/i }));
    expect(screen.getByText(/kennethfranco\.com — terminal/i)).toBeInTheDocument();
  });

  it("toggles into AI mode", () => {
    render(<Page />);
    fireEvent.click(screen.getByRole("button", { name: /^ai$/i }));
    expect(screen.getByText(/Ask Kenneth — AI/i)).toBeInTheDocument();
  });
});
