import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { AuthSheet } from "@/components/auth/AuthSheet";
import { DEMO_STUDENT } from "@/lib/demo-seed";
import { getState } from "@/lib/store";

const navigate = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => navigate }));

it("shows and hides the typed password without submitting", () => {
  render(<AuthSheet intent={{ mode: "login" }} />);
  const password = screen.getByLabelText("Password");
  fireEvent.change(password, { target: { value: "typed-password" } });
  expect(password).toHaveAttribute("type", "password");

  fireEvent.click(screen.getByRole("button", { name: "Show password" }));
  expect(password).toHaveAttribute("type", "text");
  expect(password).toHaveValue("typed-password");

  fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
  expect(password).toHaveAttribute("type", "password");
  expect(password).toHaveValue("typed-password");
  expect(navigate).not.toHaveBeenCalled();
});

it("rejects an incorrect demo password and accepts the published credentials", () => {
  render(<AuthSheet intent={{ mode: "login" }} />);
  expect(screen.queryByRole("button", { name: /google/i })).toBeNull();
  expect(screen.queryByRole("button", { name: "Create an account" })).toBeNull();

  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "Nxtintern@demo.in" } });
  const password = screen.getByLabelText("Password");
  const submit = screen.getByRole("button", { name: "Log in" });
  fireEvent.change(password, { target: { value: "NextInternDemo2026!" } });
  fireEvent.click(submit);
  expect(screen.getByRole("alert")).toHaveTextContent("Email or password is incorrect.");
  expect(getState().student).toBeNull();

  fireEvent.change(password, { target: { value: "NxtInternDemo2026!" } });
  fireEvent.click(submit);
  expect(getState().student?.email).toBe(DEMO_STUDENT.email);
  expect(navigate).toHaveBeenCalledWith({ to: "/", replace: true });
});
