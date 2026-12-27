// AddSplitModal.js
import React, { useState } from "react";
import api from "../../utils/api";
import { Modal, Button, Form } from "react-bootstrap";
import { getCurrentUser } from "../../utils/session";

const AddSplitModal = ({ closeModal, refreshData }) => {
  const [expenseData, setExpenseData] = useState({
    title: "",
    amount: "",
    members: [],
    searchEmail: "",
  });
  const [searchResult, setSearchResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isEqualSplit, setIsEqualSplit] = useState(true);
  const [splitAmounts, setSplitAmounts] = useState({});

  const handleInputChange = (e) => {
    setExpenseData({ ...expenseData, [e.target.name]: e.target.value });
  };

  const handleSearchUser = async () => {
    try {
      const response = await api.get(
        `https://spendwise-8rk4.onrender.com/api/auth/search-user?email=${encodeURIComponent(expenseData.searchEmail)}`
      );
      setSearchResult(response.data);
      setErrorMessage("");
    } catch (error) {
      setSearchResult(null);
      setErrorMessage("User not found. You can add them manually.");
    }
  };

  const handleAddMember = () => {
    if (searchResult && !expenseData.members.includes(searchResult.email)) {
      setExpenseData({
        ...expenseData,
        members: [...expenseData.members, searchResult.email],
        searchEmail: "",
      });
      setSearchResult(null);
    }
  };

  const handleAddCustomEmail = () => {
    if (expenseData.searchEmail && !expenseData.members.includes(expenseData.searchEmail)) {
      setExpenseData({
        ...expenseData,
        members: [...expenseData.members, expenseData.searchEmail],
        searchEmail: "",
      });
    }
  };

  const handleSplitTypeChange = (e) => {
    setIsEqualSplit(e.target.value === "equal");
    setSplitAmounts({});
  };

  const handleCustomAmountChange = (email, value) => {
    setSplitAmounts((prev) => ({
      ...prev,
      [email]: Number(value) || 0,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const currentUser = getCurrentUser();
    const userId = currentUser?._id;
    const userEmail = currentUser?.email;
    const amountNumber = Number(expenseData.amount);

    if (!userId || !userEmail || isNaN(amountNumber) || amountNumber <= 0 || expenseData.members.length === 0) {
      alert("Please fill all fields correctly.");
      return;
    }

    let totalAssigned = 0;
    let customSplitData = {};

    const membersData = expenseData.members.map((memberEmail) => {
      let amountOwed = isEqualSplit
        ? (amountNumber / expenseData.members.length).toFixed(2)
        : (splitAmounts[memberEmail] || 0).toFixed(2);

      totalAssigned += Number(amountOwed);
      customSplitData[memberEmail] = Number(amountOwed);

      return {
        email: memberEmail,
        amountOwed: Number(amountOwed),
      };
    });

    const remainingAmount = amountNumber - totalAssigned;
    const loggedInUserIndex = membersData.findIndex((m) => m.email === userEmail);
    if (remainingAmount !== 0) {
      if (loggedInUserIndex !== -1) {
        membersData[loggedInUserIndex].amountOwed += remainingAmount;
        customSplitData[userEmail] = membersData[loggedInUserIndex].amountOwed;
      } else {
        membersData.push({ email: userEmail, amountOwed: remainingAmount });
        customSplitData[userEmail] = remainingAmount;
      }
    }

    const payload = {
      title: expenseData.title,
      amount: amountNumber,
      isEqualSplit,
      members: membersData,
      customSplit: isEqualSplit ? undefined : customSplitData,
    };

    try {
      await api.post("https://spendwise-8rk4.onrender.com/api/split-expense/add", payload);
      refreshData();
      closeModal();
    } catch (err) {
      console.error("Failed to add expense:", err);
    }
  };

  return (
    <Modal show onHide={closeModal} centered>
      <Modal.Header closeButton>
        <Modal.Title>Add Split Expense</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Title</Form.Label>
            <Form.Control
              type="text"
              name="title"
              value={expenseData.title}
              onChange={handleInputChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Amount</Form.Label>
            <Form.Control
              type="number"
              name="amount"
              value={expenseData.amount}
              onChange={handleInputChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Add Members</Form.Label>
            <div className="d-flex">
              <Form.Control
                type="email"
                name="searchEmail"
                value={expenseData.searchEmail}
                onChange={handleInputChange}
                placeholder="Enter email"
              />
              <Button variant="outline-primary" className="ms-2" onClick={handleSearchUser}>
                Search
              </Button>
            </div>
          </Form.Group>

          {searchResult && (
            <div className="mb-3">
              <p className="text-break">Found: {searchResult.name} ({searchResult.email})</p>
              <Button variant="success" onClick={handleAddMember}>Add Member</Button>
            </div>
          )}

          {errorMessage && (
            <div className="mb-3">
              <p>{errorMessage}</p>
              <Button variant="warning" onClick={handleAddCustomEmail}>Add Manually</Button>
            </div>
          )}

          <div className="mb-3">
            <p><strong>Added Members:</strong></p>
            {expenseData.members.map((email, idx) => (
              <span key={idx} className="badge bg-secondary me-2 mb-1 text-wrap text-break">{email}</span>
            ))}
          </div>

          <Form.Group className="mb-3">
            <Form.Label>Split Type</Form.Label>
            <Form.Select onChange={handleSplitTypeChange}>
              <option value="equal">Equal Split</option>
              <option value="custom">Custom Split</option>
            </Form.Select>
          </Form.Group>

          {!isEqualSplit && (
            <div className="mb-3">
              {expenseData.members.map((member, idx) => (
                <Form.Group className="mb-2" key={member}>
                  <Form.Label className="text-break">{member} owes:</Form.Label>
                  <Form.Control
                    type="number"
                    value={splitAmounts[member] || ""}
                    onChange={(e) => handleCustomAmountChange(member, e.target.value)}
                  />
                </Form.Group>
              ))}
            </div>
          )}

          <div className="d-flex justify-content-end">
            <Button variant="secondary" onClick={closeModal} className="me-2">
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Add Expense
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default AddSplitModal;
