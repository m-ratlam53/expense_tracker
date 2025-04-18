// SettleModal.js
import React from "react";
import axios from "axios";
import { toast } from "react-toastify";

const SettleModal = ({ expense, settleAmount, setSettleAmount, onClose, onSettle }) => {
  const userId = localStorage.getItem("userId")?.trim();

  const handleSettleUp = async () => {
    if (!expense || settleAmount <= 0) return;
    try {
      await axios.post("http://localhost:5000/api/split-expense/settle-up", {
        expenseId: expense._id,
        userId,
        amountPaid: settleAmount,
      });

      toast.success("Expense settled successfully!");
      onSettle();
      onClose();
    } catch (error) {
      console.error("Error settling up:", error);
      toast.error("Failed to settle expense!");
    }
  };

  const userShare = expense.members.find(
    (m) => m.user?._id === userId || m.email === userId
  );

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Settle Up: {expense.title}</h3>
        <p>Total Amount: ${expense.amount}</p>
        <p>Your Share: ${userShare?.amountOwed || "0.00"}</p>
        <input
          type="number"
          value={settleAmount}
          onChange={(e) => setSettleAmount(parseFloat(e.target.value) || 0)}
          placeholder="Enter amount to settle"
        />
        <button onClick={handleSettleUp}>Confirm Payment</button>
        <button onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
};

export default SettleModal;
