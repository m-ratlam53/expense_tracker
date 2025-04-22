// ExpenseList.js
import React from "react";
import ExpenseCard from "./SplitExpenseCard";

const ExpenseList = ({ splitExpenses, filter, searchQuery, userId, onSettleClick }) => {
  const currentUser = JSON.parse(localStorage.getItem("user"));
  const userEmail = currentUser?.email;

  const filteredExpenses = splitExpenses.filter((expense) =>
    expense.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const expensesToRender = filteredExpenses.filter((expense) => {
    const userShare = expense.members.find(
      (m) => m.user?._id === userId || m.email === userEmail
    );

    if (filter === "pending") return userShare?.amountOwed > 0;
    if (filter === "settled") return userShare?.amountOwed === 0;
    return true;
  });

  return (
    <>
      {(filter === "pending" || filter === "all") && expensesToRender.length > 0 && (
        <>
          <h3 className="pending-header text-white">Pending Expenses</h3>
          <ul className="expense-list pending">
            {expensesToRender.map((expense) => (
              <ExpenseCard
                key={expense._id}
                expense={expense}
                userId={userId}
                type="pending"
                onSettleClick={onSettleClick}
              />
            ))}
          </ul>
        </>
      )}

      {(filter === "settled" || filter === "all") && expensesToRender.length > 0 && (
        <>
          <h3 className="settled-header text-white">Settled Expenses</h3>
          <ul className="expense-list settled">
            {expensesToRender.map((expense) => (
              <ExpenseCard
                key={expense._id}
                expense={expense}
                userId={userId}
                type="settled"
              />
            ))}
          </ul>
        </>
      )}

      {expensesToRender.length === 0 && (
        <p className="no-expenses">No {filter} expenses found.</p>
      )}
    </>
  );
};

export default ExpenseList;
