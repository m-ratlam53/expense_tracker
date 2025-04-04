import React, { useState, useEffect } from "react";
import { Container, Button } from "react-bootstrap";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import Spinner from "../../components/Spinner";
import SplitExpenseTable from "./SplitExpenseTable";
import SplitExpenseAnalytics from "./SplitExpenseAnalytics";
import SplitExpenseModal from "./SplitExpenseModal";
import { getSplitExpenses, createSplitExpense, updateSplitExpense, deleteSplitExpense } from "./splitExpenseAPI";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import BarChartIcon from "@mui/icons-material/BarChart";
import "react-toastify/dist/ReactToastify.css";
import "./SplitExpense.css";

const SplitExpense = () => {
  const navigate = useNavigate();
  const [splitExpenses, setSplitExpenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const [filter, setFilter] = useState("all");
  const [view, setView] = useState("table");
  const [values, setValues] = useState({ title: "", amount: "", description: "", date: "", status: "pending", isEqualSplit: true });
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchSplitExpenses();
  }, []);

  const fetchSplitExpenses = async () => {
    setLoading(true);
    try {
      const data = await getSplitExpenses();
      setSplitExpenses(data);
    } catch (err) {
      toast.error("Failed to fetch split expenses");
    } finally {
      setLoading(false);
    }
  };

  const handleShow = () => setShow(true);
  const handleClose = () => {
    setValues({ title: "", amount: "", description: "", date: "", status: "", isEqualSplit: true });
    setEditId(null);
    setShow(false);
  };

  const handleEdit = (expense) => {
    setValues(expense);
    setEditId(expense._id);
    setShow(true);
  };

  const handleDelete = async (expense) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      await deleteSplitExpense(expense._id);
      fetchSplitExpenses();
      toast.success("Deleted successfully");
    }
  };

  const handleChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    const userId = localStorage.getItem("userId")?.trim();
    const payload = {
      ...values,
      createdBy: userId,
      members: [{ email: localStorage.getItem("email") || "user@example.com" }],
      customSplit: {},
    };

    if (editId) {
      await updateSplitExpense(editId, payload);
      toast.success("Split Expense Updated");
    } else {
      await createSplitExpense(payload);
      toast.success("Split Expense Added");
    }
    handleClose();
    fetchSplitExpenses();
  };

  return (
    <>
      <Header />
      <ToastContainer />
      {loading ? (
        <Spinner />
      ) : (
        <Container style={{ position: "relative", zIndex: "2 !important" }} className="mt-3">
          <Button className="addNew" onClick={() => navigate('/')}>Back to Home</Button>
          <div className="filterRow">
            <div className="text-white">
              <label>Filter Status</label>
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">All</option>
                <option value="pending">Pending</option>
                <option value="settled">Settled</option>
              </select>
            </div>
            <div className="iconBtnBox">
              <FormatListBulletedIcon
                onClick={() => setView("table")}
                className={`${view === "table" ? "iconActive" : "iconDeactive"}`}
                sx={{ cursor: "pointer" }}
              />
              <BarChartIcon
                onClick={() => setView("card")}
                className={`${view === "card" ? "iconActive" : "iconDeactive"}`}
                sx={{ cursor: "pointer" }}
              />
            </div>
            <Button onClick={handleShow} className="addNew">Add Split Expense</Button>
            <Button onClick={handleShow} className="mobileBtn">+</Button>
          </div>

          {view === "table" ? (
            <SplitExpenseTable splitExpenses={splitExpenses} filter={filter} onEdit={handleEdit} onDelete={handleDelete} />
          ) : (
            <SplitExpenseAnalytics splitExpenses={splitExpenses} />
          )}

          <SplitExpenseModal
            show={show}
            handleClose={handleClose}
            handleChange={handleChange}
            handleSubmit={handleSubmit}
            values={values}
            editId={editId}
          />
        </Container>
      )}
    </>
  );
};

export default SplitExpense;
