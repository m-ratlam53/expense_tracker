// SplitExpensePage.js
import React, { useState, useEffect } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import Spinner from "../../components/Spinner";
import SplitExpenseHeader from "./SplitExpenseHeader";
import ExpenseSummary from "./ExpenseSummary";
import ExpenseList from "./SplitExpenseList";
import AddSplitModal from "./AddSplitExpenseModal";
import SettleModal from "./SettleModal";
import "./SplitExpense.css";
import { BiArrowBack } from "react-icons/bi";

const SplitExpensePage = () => {
  const navigate = useNavigate();
  const [splitExpenses, setSplitExpenses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [settleAmount, setSettleAmount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("pending");
  const userId = localStorage.getItem("userId")?.trim();

  useEffect(() => {
    if (userId) fetchSplitExpenses(userId);
  }, [userId]);

  const fetchSplitExpenses = async (userId) => {
    try {
      const response = await axios.get(
        `https://spendwise-8rk4.onrender.com/api/split-expense/${userId}`
      );
      if (response.data) {
        const activeExpenses = response.data.filter(
          (expense) => !expense.isSettled
        );
        setSplitExpenses(activeExpenses);
      }
    } catch (error) {
      console.error("Error fetching expenses:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Header />
      <button className="back-home-button mb-3" style={{ position: "relative", zIndex: "2 !important" }} onClick={() => navigate("/")}><BiArrowBack className="me-2 fs-4" /></button>
      <ToastContainer />
      {isLoading ? (
        <Spinner />
      ) : (
        <Container style={{ position: "relative", zIndex: "2 !important" }} className="mt-3">
          <div className="split-expense-container">
            <h2 style={{ color: "white", marginBottom : "30px"}}>Split Expenses</h2>

            <SplitExpenseHeader
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              filter={filter}
              setFilter={setFilter}
              onAddClick={() => setIsModalOpen(true)}
            />

            <ExpenseSummary splitExpenses={splitExpenses} />

            <ExpenseList
              splitExpenses={splitExpenses}
              filter={filter}
              searchQuery={searchQuery}
              userId={userId}
              onSettleClick={(expense) => {
                setSelectedExpense(expense);
                setSettleAmount(
                  expense.members.find((m) => m.user?._id === userId)?.amountOwed || 0
                );
              }}
            />

            {isModalOpen && (
              <AddSplitModal
                closeModal={() => setIsModalOpen(false)}
                refreshData={() => fetchSplitExpenses(userId)}
              />
            )}

            {selectedExpense && (
              <SettleModal
                expense={selectedExpense}
                settleAmount={settleAmount}
                setSettleAmount={setSettleAmount}
                onClose={() => setSelectedExpense(null)}
                onSettle={() => fetchSplitExpenses(userId)}
              />
            )}
          </div>
        </Container>
      )}
    </>
  );
};

export default SplitExpensePage;
