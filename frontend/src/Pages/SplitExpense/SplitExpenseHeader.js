// SplitExpenseHeader.js
import React from "react";
import { Row, Col, Form, Button } from "react-bootstrap";

const SplitExpenseHeader = ({ searchQuery, setSearchQuery, filter, setFilter, onAddClick }) => {
  return (
    <Row className="mb-4 g-3 align-items-center justify-content-between">
      <Col md={4}>
        <Form.Control
          type="text"
          placeholder="Search by title or group"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="shadow-sm"
        />
      </Col>

      <Col md={3}>
        <Form.Select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="shadow-sm"
        >
          <option value="pending">Pending</option>
          <option value="settled">Settled</option>
          <option value="all">All</option>
        </Form.Select>
      </Col>

      <Col md="auto">
        <Button className="split-expense-button" onClick={onAddClick}>
          + Add Expense
        </Button>
      </Col>
    </Row>
  );
};

export default SplitExpenseHeader;
