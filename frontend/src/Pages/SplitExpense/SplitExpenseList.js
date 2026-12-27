// ExpenseList.js
import React from "react";
import { Row, Col } from "react-bootstrap";
import ExpenseCard from "./SplitExpenseCard";
import { getCurrentUser } from "../../utils/session";

const ExpenseList = ({ splitExpenses, filter, searchQuery, userId, onSettleClick }) => {
  const currentUser = getCurrentUser();
  const userEmail = currentUser?.email;

  const filteredExpenses = splitExpenses.filter((expense) =>
    expense.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const splitOnly = filteredExpenses.filter(
    (expense) => expense.members && expense.members.length > 1
  );

  const pendingExpenses = splitOnly.filter((expense) => {
    const userShare = expense.members.find(
      (m) => m.user?._id === userId || m.email === userEmail
    );
    return userShare?.amountOwed > 0;
  });

  const settledExpenses = splitOnly.filter((expense) => {
    const userShare = expense.members.find(
      (m) => m.user?._id === userId || m.email === userEmail
    );
    return userShare?.amountOwed === 0;
  });

  return (
    <>
      {filter === "all" ? (
        <Row className="g-4 align-items-start">
          <Col md={6}>
            <h3 className="pending-header text-white">Pending Expenses</h3>
            <ul className="expense-list pending">
              {pendingExpenses.map((expense) => (
                <ExpenseCard
                  key={expense._id}
                  expense={expense}
                  userId={userId}
                  type="pending"
                  onSettleClick={onSettleClick}
                />
              ))}
            </ul>
          </Col>
          <Col md={6}>
            <h3 className="settled-header text-white">Settled Expenses</h3>
            <ul className="expense-list settled">
              {settledExpenses.map((expense) => (
                <ExpenseCard
                  key={expense._id}
                  expense={expense}
                  userId={userId}
                  type="settled"
                />
              ))}
            </ul>
          </Col>
        </Row>
      ) : filter === "pending" && pendingExpenses.length > 0 ? (
        <>
          <h3 className="pending-header text-white">Pending Expenses</h3>
          <Row className="g-4 expense-list settled">
            {/* <ul className="expense-list pending"> */}
              {pendingExpenses.map((expense) => (
                <Col key={expense._id} md={6} lg={4}>
                  <ExpenseCard
                    expense={expense}
                    userId={userId}
                    type="pending"
                    onSettleClick={onSettleClick}
                  />
                  </Col>
                ))}
                {/* </ul> */}
          </Row>
        </>
      ) : filter === "settled" && settledExpenses.length > 0 ? (
        <>
          <h3 className="settled-header text-white">Settled Expenses</h3>
          <Row className="g-4 expense-list settled">
            {/* <ul className="expense-list settled"> */}
              {settledExpenses.map((expense) => (
                <Col key={expense._id} md={6} lg={4}>
                  <ExpenseCard
                    expense={expense}
                    userId={userId}
                    type="settled"
                  />
                </Col>
              ))}
            {/* </ul> */}
          </Row>
        </>
      ) : (
        <p className="no-expenses">No {filter} expenses found.</p>
      )}
    </>
  );
};

export default ExpenseList;