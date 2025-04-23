// ModelForm.js
import React, { useEffect, useState } from "react";
import { Button, Form, Modal } from "react-bootstrap";

const ModelForm = ({ isShow, handleClose, handleSubmit, transaction }) => {
  const [values, setValues] = useState({
    title: "",
    amount: "",
    description: "",
    category: "",
    date: "",
    transactionType: "",
  });

  // Reset form values when modal opens
  useEffect(() => {
    if (isShow) {
      if (transaction) {
        setValues({
          title: transaction.title || "",
          amount: transaction.amount || "",
          description: transaction.description || "",
          category: transaction.category || "",
          date: transaction.date || "",
          transactionType: transaction.transactionType || "",
        });
      } else {
        setValues({
          title: "",
          amount: "",
          description: "",
          category: "",
          date: "",
          transactionType: "",
        });
      }
    }
  }, [isShow, transaction]);

  const onChangeHandler = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };

  const onSubmitHandler = (e) => {
    e.preventDefault();
    handleSubmit(values);
    handleClose();
  };

  return (
    <Modal show={isShow} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>{transaction ? "Edit" : "Add New"} Transaction</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={onSubmitHandler}>
          <Form.Group className="mb-3" controlId="formName">
            <Form.Label>Title</Form.Label>
            <Form.Control
              name="title"
              type="text"
              placeholder="Enter Transaction Name"
              value={values.title}
              onChange={onChangeHandler}
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="formAmount">
            <Form.Label>Amount</Form.Label>
            <Form.Control
              name="amount"
              type="number"
              placeholder="Enter your Amount"
              value={values.amount}
              onChange={onChangeHandler}
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="formSelect">
            <Form.Label>Category</Form.Label>
            <Form.Select
              name="category"
              value={values.category}
              onChange={onChangeHandler}
            >
              <option value="">Choose...</option>
              <option value="Groceries">Groceries</option>
              <option value="Rent">Rent</option>
              <option value="Salary">Salary</option>
              <option value="Tip">Tip</option>
              <option value="Food">Food</option>
              <option value="Medical">Medical</option>
              <option value="Utilities">Utilities</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Transportation">Transportation</option>
              <option value="Other">Other</option>
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3" controlId="formDescription">
            <Form.Label>Description</Form.Label>
            <Form.Control
              type="text"
              name="description"
              placeholder="Enter Description"
              value={values.description}
              onChange={onChangeHandler}
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="formSelect1">
            <Form.Label>Transaction Type</Form.Label>
            <Form.Select
              name="transactionType"
              value={values.transactionType}
              onChange={onChangeHandler}
            >
              <option value="">Choose...</option>
              <option value="Income">Income</option>
              <option value="expense">Expense</option>
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3" controlId="formDate">
            <Form.Label>Date</Form.Label>
            <Form.Control
              type="date"
              name="date"
              value={values.date}
              onChange={onChangeHandler}
            />
          </Form.Group>

          <Modal.Footer>
            <Button variant="secondary" onClick={handleClose}>
              Close
            </Button>
            <Button variant="primary" type="submit">
              Submit
            </Button>
          </Modal.Footer>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default ModelForm;