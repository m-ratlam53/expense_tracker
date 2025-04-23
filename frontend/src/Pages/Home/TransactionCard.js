// TransactionCard.js
import React from "react";
import { Button } from "react-bootstrap";
import { format } from "date-fns";
import "./home.css";

const TransactionCard = ({ transaction, onEdit, onDelete }) => {
  const {
    title,
    amount,
    description,
    category,
    date,
    transactionType,
  } = transaction;

  return (
    <div className={`transaction-card-box w-100 ${transactionType === "Income" ? "income-card" : "expense-card"}`}>
      <div className="transaction-card-content">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <h5 className="transaction-card-title mb-0">{title} - ₹{amount}</h5>
          <span className={`badge p-2 ${transactionType === "Income" ? "bg-success" : "bg-danger"}`}>
            {transactionType === "Income" ? "Income" : "Expense"}
          </span>
        </div>

        <p className="mb-1"><strong>Category:</strong> {category}</p>
        <p className="mb-1"><strong>Description:</strong> {description || "—"}</p>
        <p className="mb-2"><strong>Date:</strong> {format(new Date(date), "dd MMM yyyy")}</p>

        <div className="d-flex justify-content-end gap-2 mt-3">
          <Button variant="outline-primary" size="md" onClick={onEdit}>
            Edit
          </Button>
          <Button variant="outline-danger" size="md" onClick={onDelete}>
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TransactionCard;