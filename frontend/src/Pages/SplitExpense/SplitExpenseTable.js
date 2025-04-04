import React from "react";
import { Table } from "react-bootstrap";
import { FaEdit, FaTrash } from "react-icons/fa";

const SplitExpenseTable = ({ splitExpenses, filter, onEdit, onDelete }) => {
  const filteredExpenses = filter === "all" 
    ? splitExpenses 
    : splitExpenses.filter(e => e.status=== filter);

  return (
    <Table className="table">
      <thead>
        <tr>
          <th>Title</th>
          <th>Amount</th>
          <th>Description</th>
          <th>Status</th>
          <th>Date</th>
          <th>Equal Split</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {filteredExpenses.length === 0 ? (
          <tr>
            <td colSpan="7" className="text-center">No data found</td>
          </tr>
        ) : (
          filteredExpenses.map(exp => (
            <tr key={exp._id}>
              <td>{exp.title}</td>
              <td>₹{exp.amount}</td>
              <td>{exp.description}</td>
              <td>{exp.status === "settled" ? "Settled ✅" : "Pending 🕒"}</td>
              <td>{exp.date}</td>
              <td>{exp.isEqualSplit ? "Yes" : "No"}</td>
              <td>
                <FaEdit
                  onClick={() => onEdit(exp)}
                  style={{ color: "#ffc107", cursor: "pointer", marginRight: "10px" }}
                />
                <FaTrash
                  onClick={() => onDelete(exp)}
                  style={{ color: "#dc3545", cursor: "pointer" }}
                />
              </td>
            </tr>
          ))
        )}
      </tbody>
    </Table>
  );
};

export default SplitExpenseTable;
