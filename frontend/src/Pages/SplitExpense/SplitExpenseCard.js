// ExpenseCard.js
import React from "react";
import { getCurrentUser } from "../../utils/session";

const ExpenseCard = ({ expense, userId, type, onSettleClick }) => {
  const currentUser = getCurrentUser();
  const userEmail = currentUser?.email;

  const userShare = expense.members.find(
    (m) => m.user?._id === userId || m.email === userEmail
  );

  const cardClass = type === "pending" ? "pending-card" : "settled-card";
  const amountClass = type === "pending" ? "pending-amount" : "settled-label";

  return (
    <li className={`expense-card ${cardClass}`}>
      <h3>
        {expense.title} - ₹{expense.amount}
      </h3>
      <p>Created By: {expense.createdBy?.name || "Unknown"}</p>
      <p className={amountClass}>
        {type === "pending"
          ? `Your Share: ₹${userShare?.amountOwed?.toFixed(2) || "0.00"}`
          : "Settled ✅"}
      </p>

      {type === "pending" && (
        <button className="settle-up-btn" onClick={() => onSettleClick(expense)}>
          Settle Up
        </button>
      )}

      {/* Breakdown for Settled */}
      {type === "settled" && expense.settlementHistory?.length > 0 && (
        <details className="settlement-breakdown">
          <summary>View Settlement Breakdown</summary>
          <ul>
            {Object.entries(
              expense.settlementHistory.reduce((acc, history) => {
                const userKey = history.user || history.email;
                if (!acc[userKey]) {
                  acc[userKey] = {
                    email: history.email,
                    totalPaid: 0,
                    payments: []
                  };
                }
                acc[userKey].totalPaid += history.amountPaid;
                acc[userKey].payments.push(history);
                return acc;
              }, {})
            ).map(([userIdOrEmail, userHistory]) => (
              <li key={userIdOrEmail}>
                <strong>{userHistory.email}</strong>
                <span> (Total Paid: {userHistory.totalPaid.toFixed(2)})</span>
                <ul>
                  {userHistory.payments.map((payment, index) => (
                    <li key={index}>
                      Paid {payment.amountPaid} on {new Date(payment.settledAt).toLocaleDateString()}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </details>
      )}
    </li>
  );
};

export default ExpenseCard;
