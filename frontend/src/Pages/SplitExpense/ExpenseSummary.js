// ExpenseSummary.js
import React from "react";
import { Card, Row, Col } from "react-bootstrap";
import { getCurrentUser } from "../../utils/session";

const ExpenseSummary = ({ splitExpenses }) => {
  const currentUser = getCurrentUser();
  const userId = currentUser?._id;
  const userEmail = currentUser?.email;

  const totalPending = splitExpenses.reduce((acc, expense) => {
    const userShare = expense.members.find(
      (m) => m.user?._id === userId || m.email === userEmail
    );
    return acc + (userShare?.amountOwed || 0);
  }, 0);

  const totalSettled = splitExpenses.reduce((acc, expense) => {
    const userPayments = (expense.settlementHistory || []).filter(
      (payment) => payment.user === userId || payment.email === userEmail
    );
    return userPayments.reduce((sum, payment) => sum + payment.amountPaid, acc);
  }, 0);

  return (
    <Row className="mb-4 g-3">
      <Col md={6}>
        <Card className="shadow-sm h-100">
          <Card.Header className="bg-danger text-white fw-bold">
            Total Pending
          </Card.Header>
          <Card.Body>
            <Card.Text className="fs-4 text-center text-danger">
              ₹ {totalPending.toFixed(2)}
            </Card.Text>
          </Card.Body>
        </Card>
      </Col>

      <Col md={6}>
        <Card className="shadow-sm h-100">
          <Card.Header className="bg-success text-white fw-bold">
            Total Settled 
          </Card.Header>
          <Card.Body>
            <Card.Text className="fs-4 text-center text-success">
              ₹ {totalSettled.toFixed(2)}
            </Card.Text>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default ExpenseSummary;
