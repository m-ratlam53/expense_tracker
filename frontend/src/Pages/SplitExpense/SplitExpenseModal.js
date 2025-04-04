import React from "react";
import { Modal, Form, Button } from "react-bootstrap";

const SplitExpenseModal = ({ show, handleClose, handleChange, handleSubmit, values, editId }) => {
  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>{editId !== null ? "Edit Split Expense" : "Add Split Expense"}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Title</Form.Label>
            <Form.Control name="title" type="text" placeholder="Enter Title" value={values.title} onChange={handleChange} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Amount</Form.Label>
            <Form.Control name="amount" type="number" placeholder="Enter Amount" value={values.amount} onChange={handleChange} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control name="description" type="text" placeholder="Enter Description" value={values.description} onChange={handleChange} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Status</Form.Label>
            <Form.Select name="status" value={values.status || 'pending'} onChange={handleChange}>
              <option value="pending">Pending</option>
              <option value="settled">Settled</option>
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Date</Form.Label>
            <Form.Control name="date" type="date" value={values.date} onChange={handleChange} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Check
              type="checkbox"
              label="Equal Split"
              name="isEqualSplit"
              checked={values.isEqualSplit}
              onChange={(e) => handleChange({ target: { name: "isEqualSplit", value: e.target.checked } })}
            />
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer className="d-flex justify-content-between">
        <Button variant="secondary" onClick={handleClose}>Close</Button>
        <Button variant="primary" onClick={handleSubmit}>{editId !== null ? "Update" : "Submit"}</Button>
      </Modal.Footer>
    </Modal>
  );
};

export default SplitExpenseModal;
