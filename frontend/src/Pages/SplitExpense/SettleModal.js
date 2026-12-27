// SettleModal.js
import React from "react";
import api from "../../utils/api";
import { Modal, Button, Form } from "react-bootstrap";
import { toast } from "react-toastify";
import { getCurrentUser } from "../../utils/session";

const SettleModal = ({ expense, settleAmount, setSettleAmount, onClose, onSettle }) => {
  const userId = getCurrentUser()?._id;

  const handleSettleUp = async () => {
    if (!expense || settleAmount <= 0) return;
    try {
      await api.post("https://spendwise-8rk4.onrender.com/api/split-expense/settle-up", {
        expenseId: expense._id,
        amountPaid: settleAmount,
      });

      toast.success("Expense settled successfully!");
      onSettle();
      onClose();
    } catch (error) {
      console.error("Error settling up:", error);
      toast.error(error.response?.data?.error || "Failed to settle expense!");
    }
  };

  const userShare = expense.members.find(
    (m) => m.user?._id === userId || m.email === userId
  );

  return (
    <Modal show onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Settle Up: {expense.title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p><strong>Total Amount:</strong> ₹{expense.amount}</p>
        <p><strong>Your Share:</strong> ₹{userShare?.amountOwed || "0.00"}</p>
        <Form.Group controlId="settleAmount">
          <Form.Label>Enter amount to settle</Form.Label>
          <Form.Control
            type="number"
            value={settleAmount}
            onChange={(e) => setSettleAmount(parseFloat(e.target.value) || 0)}
            placeholder="Amount"
          />
        </Form.Group>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={handleSettleUp}>Confirm Payment</Button>
      </Modal.Footer>
    </Modal>
  );
};

export default SettleModal;
