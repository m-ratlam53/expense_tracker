import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import App from "./App";
import Analytics from "./Pages/Home/Analytics";
import ModelForm from "./Pages/Home/ModelForm";

// The animated background needs a real canvas
jest.mock("react-tsparticles", () => () => null);
jest.mock("tsparticles", () => ({ loadFull: jest.fn() }));

beforeEach(() => {
  localStorage.clear();
  window.history.pushState({}, "", "/");
});
afterEach(() => jest.restoreAllMocks());

test("sends logged-out visitors to the login page", async () => {
  render(<App />);
  expect(await screen.findByRole("button", { name: "Login" })).toBeInTheDocument();
});

test("asks for the emailed code before logging in a new user", async () => {
  jest.spyOn(axios, "post").mockResolvedValue({ data: { success: true, needsVerification: true } });
  window.history.pushState({}, "", "/register");
  render(<App />);
  userEvent.type(screen.getByLabelText("Email address"), "new@example.com");
  userEvent.click(screen.getByRole("button", { name: "Signup" }));
  expect(await screen.findByText(/code we sent to new@example.com/)).toBeInTheDocument();
  expect(localStorage.getItem("token")).toBeNull();
});

test("analytics shows 0% instead of NaN without transactions", () => {
  render(<Analytics transactions={[]} />);
  expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
  expect(screen.getAllByText("0%")).toHaveLength(4);
});

test("editing a transaction fills in its dates and keeps the form open", async () => {
  const handleSubmit = jest.fn();
  const handleClose = jest.fn();
  const transaction = {
    title: "Rent", amount: 5, description: "d", category: "Rent", transactionType: "expense",
    date: "2026-12-20T00:00:00.000Z", dueDate: "2026-12-28T00:00:00.000Z",
  };
  render(<ModelForm isShow transaction={transaction} handleSubmit={handleSubmit} handleClose={handleClose} />);
  await waitFor(() => expect(screen.getByLabelText("Date")).toHaveValue("2026-12-20"));
  expect(screen.getByLabelText("Due date (optional)")).toHaveValue("2026-12-28");
  userEvent.click(screen.getByRole("button", { name: "Submit" }));
  expect(handleSubmit).toHaveBeenCalledWith(expect.objectContaining({ date: "2026-12-20", dueDate: "2026-12-28" }));
  expect(handleClose).not.toHaveBeenCalled();
});
