// AddSplitModal.js
import React, { useState } from "react";
import axios from "axios";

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
      const response = await axios.get(
        `http://localhost:5000/api/auth/search-user?email=${expenseData.searchEmail}`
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
    const userId = localStorage.getItem("userId")?.trim();
    const userEmail = localStorage.getItem("userEmail")?.trim();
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
      createdBy: userId,
      customSplit: isEqualSplit ? undefined : customSplitData,
    };

    try {
      await axios.post("http://localhost:5000/api/split-expense/add", payload);
      refreshData();
      closeModal();
    } catch (err) {
      console.error("Failed to add expense:", err);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Add Split Expense</h3>
        <form onSubmit={handleSubmit}>
          <label>Title:</label>
          <input type="text" name="title" value={expenseData.title} onChange={handleInputChange} required />

          <label>Amount:</label>
          <input type="number" name="amount" value={expenseData.amount} onChange={handleInputChange} required />

          <label>Add Members:</label>
          <input
            type="email"
            name="searchEmail"
            value={expenseData.searchEmail}
            onChange={handleInputChange}
            placeholder="Enter email"
          />
          <button type="button" onClick={handleSearchUser}>Search</button>

          {searchResult && (
            <div>
              <p>Found: {searchResult.name} ({searchResult.email})</p>
              <button type="button" onClick={handleAddMember}>Add Member</button>
            </div>
          )}

          {errorMessage && (
            <div>
              <p>{errorMessage}</p>
              <button type="button" onClick={handleAddCustomEmail}>Add Manually</button>
            </div>
          )}

          <div className="selected-members">
            <p>Added Members:</p>
            {expenseData.members.map((email, idx) => (
              <span key={idx} className="member-tag">{email}</span>
            ))}
          </div>

          <label>Split Type:</label>
          <select onChange={handleSplitTypeChange}>
            <option value="equal">Equal Split</option>
            <option value="custom">Custom Split</option>
          </select>

          {!isEqualSplit && (
            <div className="custom-split">
              {expenseData.members.map((member, idx) => (
                <div key={member}>
                  <label>{member} owes:</label>
                  <input
                    type="number"
                    value={splitAmounts[member] || ""}
                    onChange={(e) => handleCustomAmountChange(member, e.target.value)}
                  />
                </div>
              ))}
            </div>
          )}

          <button type="submit">Add Expense</button>
          <button type="button" onClick={closeModal}>Cancel</button>
        </form>
      </div>
    </div>
  );
};

export default AddSplitModal;
