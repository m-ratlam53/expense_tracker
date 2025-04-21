// ExpenseSummary.js
import React from "react";

const ExpenseSummary = ({ splitExpenses }) => {
  const userId = localStorage.getItem("userId")?.trim();
  const currentUser = JSON.parse(localStorage.getItem("user"));
  const userEmail = currentUser?.email;

  const totalPending = splitExpenses.reduce((acc, expense) => {
    const userShare = expense.members.find(
      (m) => m.user?._id === userId || m.email === userEmail
    );
    return acc + (userShare?.amountOwed || 0);
  }, 0);

  const totalSettled = splitExpenses.reduce((acc, expense) => {
    const userShare = expense.members.find(
      (m) => m.user?._id === userId || m.email === userEmail
    );
    return acc + (userShare?.amountOwed === 0 ? expense.amount : 0);
  }, 0);

  return (
    <div className="expense-summary">
      <p>
        <strong>Total Pending:</strong> ${totalPending.toFixed(2)}
      </p>
      <p>
        <strong>Total Settled:</strong> ${totalSettled.toFixed(2)}
      </p>
    </div>
  );
};

export default ExpenseSummary;
