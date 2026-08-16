import { render, screen, fireEvent } from "@testing-library/react";
import { Terminal } from "@/components/terminal/Terminal";

describe("Terminal Component", () => {
  it("accepts command input and appends output to history", () => {
    render(<Terminal />);
    const input = screen.getByPlaceholderText(/type a command/i);
    fireEvent.change(input, { target: { value: "help" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getByText(/^Available commands:/)).toBeInTheDocument();
  });

  it("clears the input after running a command", () => {
    render(<Terminal />);
    const input = screen.getByPlaceholderText(/type a command/i) as HTMLInputElement;
    fireEvent.change(input, { target: { value: "whoami" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(input.value).toBe("");
    expect(screen.getByText("guest")).toBeInTheDocument();
  });
});
