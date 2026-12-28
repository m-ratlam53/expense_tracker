// TransactionCard.js
import React from "react";
import { Button } from "react-bootstrap";
import { format, parseISO } from "date-fns";
import "./home.css";

// Dates are stored as midnight UTC, so read only the day part: converting it to
// local time would show the previous day west of UTC.
const formatDay = (isoDate) => format(parseISO(isoDate.slice(0, 10)), "dd MMM yyyy");

const TransactionCard = ({ transaction, onEdit, onDelete }) => {
  const {
    title,
    amount,
    description,
    category,
    date,
    transactionType,
    dueDate,
  } = transaction;

  return (
    <div className={`transaction-card-box ${transactionType === "Income" ? "Income-card" : "hexpense-card"}`}>
      <div className="transaction-card-content">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <h5 className="transaction-card-title mb-0">{title} - ₹{amount}</h5>
          <span className={`badge p-2 ${transactionType === "Income" ? "bg-success" : "bg-danger"}`}>
            {transactionType === "Income" ? "Income" : "Expense"}
          </span>
        </div>

        <p className="mb-1"><strong>Category:</strong> {category}</p>
        <p className="mb-1"><strong>Description:</strong> {description || "—"}</p>
        <p className="mb-2"><strong>Date:</strong> {formatDay(date)}</p>
        {dueDate && <p className="mb-2"><strong>Due:</strong> {formatDay(dueDate)}</p>}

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