import React, { useState, useEffect } from "react";
import axios from "axios";
import "./SplitExpense.css";
import { toast } from "react-toastify";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css"; // Import toast styles
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import Spinner from "../../components/Spinner";
import { Container} from "react-bootstrap";

const SplitExpense = () => {
    const navigate = useNavigate();
    const [splitExpenses, setSplitExpenses] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEqualSplit, setIsEqualSplit] = useState(true);
    const [expenseData, setExpenseData] = useState({
        title: "",
        amount: "",
        members: [],
        searchEmail: "",
    });
    const [searchResult, setSearchResult] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [splitAmounts, setSplitAmounts] = useState({});
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [settleAmount, setSettleAmount] = useState(0);
    const [filter, setFilter] = useState("pending"); // ✅ Filter for pending vs. settled expenses
    const [searchQuery, setSearchQuery] = useState(""); // 🔍 Search state
    const userId = localStorage.getItem("userId")?.trim();

    useEffect(() => {
        if (userId) {
            fetchSplitExpenses(userId);
        }
    }, [userId]);

    // 🔎 Filter function for search
    const filteredExpenses = splitExpenses.filter(expense =>
        expense.title.toLowerCase().includes(searchQuery.toLowerCase())
    )
    const fetchSplitExpenses = async (userId) => {
        console.log("🟢 Fetching expenses for userId:", userId); // Debugging log
        try {
            const response = await axios.get(`http://localhost:5000/api/split-expense/${userId}`);
            if (response.data) {
                // ✅ Remove fully settled expenses before updating state
                const activeExpenses = response.data.filter(expense => !expense.isSettled);
                setSplitExpenses(activeExpenses);
            }
            // setSplitExpenses(response.data);
        } catch (error) {
            console.error("Error fetching expenses:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSettleUp = async () => {
        if (!selectedExpense || settleAmount <= 0) return;
        console.log("Settling Expense:", selectedExpense);  // ✅ Log selected expense
        console.log("Expense ID Sent:", selectedExpense._id);  // ✅ Log expenseId being sent
        console.log("User ID Sent:", userId);
        console.log("Amount Paid:", settleAmount);
        try {
            await axios.post("http://localhost:5000/api/split-expense/settle-up", {
                expenseId: selectedExpense._id,
                userId,
                amountPaid: settleAmount,
            });

            toast.success("Expense settled successfully!");

            // Fetch updated expenses from backend to reflect changes in UI
            await fetchSplitExpenses(userId);

            setSelectedExpense(null);
            setSettleAmount(0);
        } catch (error) {
            console.error("Error settling up:", error);
            toast.error("Failed to settle expense!");
        }
    };



    const handleSelectExpense = (expense) => {
        setSelectedExpense(expense);
        setSettleAmount(expense.members.find(m => m.user?._id === userId)?.amountOwed || 0); // Auto-fill owed amount
    };


    const handleInputChange = (e) => {
        setExpenseData({ ...expenseData, [e.target.name]: e.target.value });
    };

    const handleSearchUser = async () => {
        try {
            const response = await axios.get(`http://localhost:5000/api/auth/search-user?email=${expenseData.searchEmail}`);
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

    // const handleCustomAmountChange = (email, value) => {
    //     setSplitAmounts({
    //         ...splitAmounts,
    //         [email]: parseFloat(value) || 0,
    //     });
    // };

    const handleCustomAmountChange = (email, value) => {
        setSplitAmounts((prev) => ({
            ...prev,
            [email]: Number(value) || 0, // Ensures it's a valid number
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
    
        const userId = localStorage.getItem("userId")?.trim();
        const userEmail = localStorage.getItem("userEmail")?.trim();
    
        if (!userId || !userEmail) {
            console.error("❌ User ID or Email missing in localStorage!");
            alert("Please log in again before adding an expense.");
            return;
        }
    
        const amountNumber = Number(expenseData.amount);
        if (isNaN(amountNumber) || amountNumber <= 0) {
            console.error("❌ Invalid amount:", expenseData.amount);
            return;
        }
    
        if (!Array.isArray(expenseData.members) || expenseData.members.length === 0) {
            console.error("❌ Members list is empty or invalid:", expenseData.members);
            return;
        }
    
        let totalAssigned = 0;
        let customSplitData = {}; // Store custom split amounts
        let membersData = expenseData.members.map(memberEmail => {
            let amountOwed = isEqualSplit
                ? (amountNumber / expenseData.members.length).toFixed(2)
                : (splitAmounts[memberEmail] ? splitAmounts[memberEmail] : 0).toFixed(2);
    
            totalAssigned += Number(amountOwed); // Track assigned amounts
            customSplitData[memberEmail] = Number(amountOwed); // Store for backend
    
            return {
                email: memberEmail,
                amountOwed: Number(amountOwed),
            };
        });
    
        // If totalAssigned is less than amountNumber, assign remaining amount to the logged-in user
        const remainingAmount = amountNumber - totalAssigned;
        if (remainingAmount !== 0) {
            const loggedInUserIndex = membersData.findIndex(member => member.email === userEmail);
            if (loggedInUserIndex !== -1) {
                membersData[loggedInUserIndex].amountOwed += remainingAmount;
                customSplitData[userEmail] = membersData[loggedInUserIndex].amountOwed; // Update custom split
            } else {
                membersData.push({
                    email: userEmail,
                    amountOwed: remainingAmount,
                });
                customSplitData[userEmail] = remainingAmount;
            }
        }
    
        // Construct the expense payload
        const expensePayload = {
            title: expenseData.title,
            amount: amountNumber,
            isEqualSplit,
            members: membersData,
            createdBy: userId.trim(),
            customSplit: isEqualSplit ? undefined : customSplitData, // Pass only if custom split
        };
    
        console.log("🚀 Submitting Expense:", expensePayload);
    
        try {
            const response = await axios.post("http://localhost:5000/api/split-expense/add", expensePayload);
            console.log("✅ Expense saved:", response.data);
    
            setIsModalOpen(false);
            setExpenseData({ title: "", amount: "", members: [], searchEmail: "" });
    
            fetchSplitExpenses(userId);
        } catch (error) {
            console.error("❌ Error adding expense:", error.response?.data || error.message);
        }
    };
    
    
    
    
    
    

    return (
        <>
      <Header />
      <ToastContainer />
      {loading ? (
        <Spinner />
      ) : (
        <Container style={{ position: "relative", zIndex: "2 !important" }} className="mt-3">
            <div className="split-expense-container">
                <ToastContainer />
                {/* ✅ Button to navigate back to Home */}
                <button className="side-button" onClick={() => navigate("/")}>Back to Home</button>
                <h2 style={{color:"white"}}>Split Expenses</h2>

                {/* 🔍 Search Bar */}
                <input
                    type="text"
                    placeholder="Search expenses..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="search-bar"
                />

                {/* 🔹 Filter Dropdown */}
                <div className="filter-container">
                    <label>Show:</label>
                    <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                        <option value="pending">Pending Expenses</option>
                        <option value="settled">Settled Expenses</option>
                    </select>
                </div>

                <button className="open-modal-btn" onClick={() => setIsModalOpen(true)}>
                    + Add Split Expense
                </button>

                {isLoading ? (
                    <p>Loading expenses...</p>
                ) : splitExpenses.length === 0 ? (
                    <p>No split expenses found.</p>
                ) : (
                    <>
                        {/* 📊 Summary Section */}
                        <div className="expense-summary">
                            <p><strong>Total Pending: </strong>$
                                {splitExpenses.reduce((acc, expense) => {
                                    const storedUser = JSON.parse(localStorage.getItem("user"));
                                    const currentUserEmail = storedUser?.email;
                                    const userShare = expense.members.find(m =>
                                        (m.user?._id?.toString() === userId.toString()) ||
                                        (m.email === currentUserEmail)
                                    );
                                    return acc + (userShare?.amountOwed || 0);
                                }, 0).toFixed(2)}
                            </p>

                            <p><strong>Total Settled: </strong>$
                                {splitExpenses.reduce((acc, expense) => {
                                    const storedUser = JSON.parse(localStorage.getItem("user"));
                                    const currentUserEmail = storedUser?.email;
                                    const userShare = expense.members.find(m =>
                                        (m.user?._id?.toString() === userId.toString()) ||
                                        (m.email === currentUserEmail)
                                    );
                                    return acc + (userShare?.amountOwed === 0 ? expense.amount : 0);
                                }, 0).toFixed(2)}
                            </p>
                        </div>

                        {/* 🔴 Pending Expenses Section */}
                        {filter === "pending" && (
                            <>
                                <h3 className="pending-header">Pending Expenses</h3>
                                <ul className="expense-list pending">
                                    {filteredExpenses.filter(expense => {
                                        const storedUser = JSON.parse(localStorage.getItem("user"));
                                        const currentUserEmail = storedUser?.email;
                                        const userShare = expense.members.find(m =>
                                            (m.user?._id?.toString() === userId.toString()) ||
                                            (m.email === currentUserEmail)
                                        );
                                        return userShare?.amountOwed > 0; // ✅ Show only pending
                                    }).map((expense) => {
                                        const storedUser = JSON.parse(localStorage.getItem("user"));
                                        const currentUserEmail = storedUser?.email;
                                        const userShare = expense.members.find(m =>
                                            (m.user?._id?.toString() === userId.toString()) ||
                                            (m.email === currentUserEmail)
                                        );

                                        return (
                                            <li key={expense._id} className="expense-card pending-card">
                                                <h3>{expense.title} - ${expense.amount}</h3>
                                                <p>Created By: {expense.createdBy?.name || "Unknown"}</p>
                                                <p className="pending-amount">Your Share: <strong>${userShare?.amountOwed?.toFixed(2) || "0.00"}</strong></p>

                                                <button className="settle-up-btn" onClick={() => handleSelectExpense(expense)}>
                                                    Settle Up
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </>
                        )}

                        {/* ✅ Settled Expenses Section */}
                        {filter === "settled" && (
                            <>
                                <h3 className="settled-header">Settled Expenses</h3>
                                {filteredExpenses.some(expense => {
                                    const storedUser = JSON.parse(localStorage.getItem("user"));
                                    const currentUserEmail = storedUser?.email;
                                    const userShare = expense.members.find(m =>
                                        (m.user?._id?.toString() === userId.toString()) ||
                                        (m.email === currentUserEmail)
                                    );
                                    return userShare?.amountOwed === 0;
                                }) ? (
                                    <ul className="expense-list settled">
                                        {filteredExpenses.filter(expense => {
                                            const storedUser = JSON.parse(localStorage.getItem("user"));
                                            const currentUserEmail = storedUser?.email;
                                            const userShare = expense.members.find(m =>
                                                (m.user?._id?.toString() === userId.toString()) ||
                                                (m.email === currentUserEmail)
                                            );
                                            return userShare?.amountOwed === 0;
                                        }).map((expense) => (
                                            <li key={expense._id} className="expense-card settled-card">
                                                <h3>{expense.title} - ${expense.amount}</h3>
                                                <p>Created By: {expense.createdBy?.name || "Unknown"}</p>
                                                <p className="settled-label">Settled ✅</p>

                                                {/* 🔹 Enhanced Settlement History Breakdown */}
                                                {expense.settlementHistory.length > 0 && (
                                                    <details>
                                                        <summary>View Settlement Breakdown</summary>
                                                        <ul>
                                                            {Object.entries(
                                                                expense.settlementHistory.reduce((acc, history) => {
                                                                    const userKey = history.user || history.email;
                                                                    if (!acc[userKey]) {
                                                                        acc[userKey] = {
                                                                            email: history.email,
                                                                            totalPaid: 0,
                                                                            payments: []
                                                                        };
                                                                    }
                                                                    acc[userKey].totalPaid += history.amountPaid;
                                                                    acc[userKey].payments.push(history);
                                                                    return acc;
                                                                }, {})
                                                            ).map(([userIdOrEmail, userHistory]) => (
                                                                <li key={userIdOrEmail}>
                                                                    <strong>{userHistory.email}</strong>
                                                                    <span> (Total Paid: ${userHistory.totalPaid.toFixed(2)})</span>
                                                                    <ul>
                                                                        {userHistory.payments.map((payment, index) => (
                                                                            <li key={index}>
                                                                                Paid ${payment.amountPaid} on {new Date(payment.settledAt).toLocaleDateString()}
                                                                            </li>
                                                                        ))}
                                                                    </ul>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </details>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="no-expenses">No settled expenses</p>
                                )}
                            </>
                        )}


                    </>
                )}

                {/* Add Split Expense Modal (unchanged) */}
                {isModalOpen && (
                    <div className="modal-overlay">
                        <div className="modal-content">
                            <h3>Add Split Expense</h3>
                            <form onSubmit={handleSubmit}>
                                <label>Title:</label>
                                <input type="text" name="title" value={expenseData.title} onChange={handleInputChange} required />

                                <label>Amount:</label>
                                <input type="number" name="amount" value={expenseData.amount} onChange={handleInputChange} required />

                                <label>Add Members:</label>
                                <input type="email" name="searchEmail" value={expenseData.searchEmail} onChange={handleInputChange} placeholder="Enter email" />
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
                                    {expenseData.members.map((email, index) => (
                                        <span key={index} className="member-tag">{email}</span>
                                    ))}
                                </div>

                                <label>Split Type:</label>
                                <select onChange={handleSplitTypeChange}>
                                    <option value="equal">Equal Split</option>
                                    <option value="custom">Custom Split</option>
                                </select>
                                {!isEqualSplit && (
                                    <div className="custom-split">
                                        {expenseData.members?.map((member, index) => (
                                            <div key={member.email || index}> {/* Use email if object, fallback to index */}
                                                <label>{member.email || member} owes:</label>
                                                <input
                                                    type="number"
                                                    value={splitAmounts[member.email || member] || ""}
                                                    onChange={(e) => handleCustomAmountChange(member.email || member, e.target.value)}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}



                                <button type="submit">Add Expense</button>
                                <button type="button" onClick={() => setIsModalOpen(false)}>Cancel</button>
                            </form>
                        </div>
                    </div>
                )}

                {/* Settle Up Modal (unchanged) */}
                {selectedExpense && (
                    <div className="modal-overlay">
                        <div className="modal-content">
                            <h3>Settle Up: {selectedExpense.title}</h3>
                            <p>Total Amount: ${selectedExpense.amount}</p>
                            <p>Your Share: ${
                                selectedExpense.members.find(m =>
                                    (m.user?._id?.toString() === userId.toString()) ||
                                    (m.email === userId)
                                )?.amountOwed || "0.00"
                            }</p>
                            <input
                                type="number"
                                value={settleAmount}
                                onChange={(e) => setSettleAmount(parseFloat(e.target.value) || 0)}
                                placeholder="Enter amount to settle"
                            />
                            <button onClick={handleSettleUp}>Confirm Payment</button>
                            <button onClick={() => setSelectedExpense(null)}>Cancel</button>
                        </div>
                    </div>
                )}
            </div>
        </Container>
    )}
  </>
    );


};

export default SplitExpense;
