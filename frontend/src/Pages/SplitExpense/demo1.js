import React, { useState, useEffect } from "react";
import { Container, Button, Modal, Form } from "react-bootstrap";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import Spinner from "../../components/Spinner";
import CircularProgressBar from "../../components/CircularProgressBar";
import LineProgressBar from "../../components/LineProgressBar";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import BarChartIcon from "@mui/icons-material/BarChart";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import "react-toastify/dist/ReactToastify.css";
import "../Home/home.css";

const SplitExpense = () => {
  const navigate = useNavigate();
  const [splitExpenses, setSplitExpenses] = useState([]);
  const userId = localStorage.getItem('userId')?.trim();
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const [filter, setFilter] = useState("all");
  const [view, setView] = useState("table");
  const [values, setValues] = useState({ title: "", amount: "", description: "", date: "", status: "pending" });
  const [editId, setEditId] = useState(null);

  const handleShow = () => setShow(true);
  const handleClose = () => setShow(false);

  useEffect(() => {
    const storedExpenses = JSON.parse(localStorage.getItem(`splitExpenses_${userId}`)) || [];
    setSplitExpenses(storedExpenses);
    setLoading(false);
  }, []);

  const handleEdit = (expense) => {
    setValues(expense);
    setEditId(expense.id);
    setShow(true);
  };

  const handleChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    if (editId !== null) {
      const updatedExpenses = splitExpenses.map(exp => exp.id === editId ? { ...values, id: editId } : exp);
      setSplitExpenses(updatedExpenses);
      localStorage.setItem(`splitExpenses_${userId}`, JSON.stringify(updatedExpenses));
      setEditId(null);
      toast.success("Split Expense Updated");
      handleClose();
      return;
    }
    const newExpense = {
      id: splitExpenses.length + 1,
      title: values.title,
      amount: values.amount,
      description: values.description,
      date: values.date,
      status: values.status || "pending"
    };
    const updatedExpenses = [newExpense, ...splitExpenses];
    setSplitExpenses(updatedExpenses);
    localStorage.setItem(`splitExpenses_${userId}`, JSON.stringify(updatedExpenses));
    setValues({ title: "", amount: "", description: "", date: "", status: "pending" });
    toast.success("Split Expense Added");
    handleClose();
  };

  const handleTableClick = () => setView("table");
  const handleCardClick = () => setView("card");

  const totalAmount = splitExpenses.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
  const pendingAmount = splitExpenses.filter(e => e.status === 'pending').reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
  const settledAmount = splitExpenses.filter(e => e.status === 'settled').reduce((acc, curr) => acc + Number(curr.amount || 0), 0);

  return (
    <>
      <Header />
      {loading ? (
        <Spinner />
      ) : (
        <Container style={{ position: "relative", zIndex: "2 !important" }} className="mt-3">
          <Button className="addNew" onClick={() => navigate('/')}>Back to Home</Button>
          <div className="filterRow">
            <div className="text-white">
              <Form.Group className="mb-3">
                <Form.Label>Filter Status</Form.Label>
                <Form.Select value={filter} onChange={(e) => setFilter(e.target.value)}>
                  <option value="all">All</option>
                  <option value="pending">Pending</option>
                  <option value="settled">Settled</option>
                </Form.Select>
              </Form.Group>
            </div>
            <div className="text-white iconBtnBox">
              <FormatListBulletedIcon
                sx={{ cursor: "pointer" }}
                onClick={handleTableClick}
                className={`${view === "table" ? "iconActive" : "iconDeactive"}`}
              />
              <BarChartIcon
                sx={{ cursor: "pointer" }}
                onClick={handleCardClick}
                className={`${view === "card" ? "iconActive" : "iconDeactive"}`}
              />
            </div>
            <Button onClick={handleShow} className="addNew">Add Split Expense</Button>
            <Button onClick={handleShow} className="mobileBtn">+</Button>
          </div>

          {view === "table" ? (
            <table className="table table-hover expense-list" style={{ backgroundColor: "white", color: "black" }}>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Amount</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {splitExpenses.filter(exp => filter === "all" || exp.status === filter).length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center">No data found</td>
                  </tr>
                ) : (
                  splitExpenses.filter(exp => filter === "all" || exp.status === filter).map(exp => (
                    <tr key={exp.id}>
                      <td>{exp.title}</td>
                      <td>{exp.amount}</td>
                      <td>{exp.description}</td>
                      <td>{exp.status === "settled" ? "Settled ✅" : "Pending 🕒"}</td>
                      <td>{exp.date}</td>
                      <td>
                        <EditIcon
                          onClick={() => handleEdit(exp)}
                          style={{ color: "#ffc107", cursor: "pointer", marginRight: "10px" }}
                        />
                        <DeleteIcon
                          onClick={() => {
                            if (window.confirm('Are you sure you want to delete this expense?')) {
                              const updatedExpenses = splitExpenses.filter(e => e.id !== exp.id);
                              setSplitExpenses(updatedExpenses);
                              localStorage.setItem(`splitExpenses_${userId}`, JSON.stringify(updatedExpenses));
                            }
                          }}
                          style={{ color: "#dc3545", cursor: "pointer" }}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <>
              <div className="text-white row">
                <div className="col-md-6 mb-4 d-flex flex-column align-items-center">
                  <h5 className="text-center mb-3">Circular Progress</h5>
                  <CircularProgressBar
                    percentage1={splitExpenses.filter(e => e.status === 'pending').length}
                    percentage2={splitExpenses.filter(e => e.status === 'settled').length}
                    color1="#dc3545"
                    color2="#28a745"
                    size={150}
                  />
                </div>
                <div className="col-md-6">
                  <h5 className="text-center mb-3">Progress Bar</h5>
                  <LineProgressBar
                    label1="Pending"
                    percentage1={splitExpenses.filter(e => e.status === 'pending').length}
                    color1="#dc3545"
                    label2="Settled"
                    percentage2={splitExpenses.filter(e => e.status === 'settled').length}
                    color2="#28a745"
                    height={20}
                  />
                </div>
              </div>
              <div className="text-white text-center mt-3">
                <h6>Total Expenses: ₹{totalAmount}</h6>
                <p>Pending Amount: ₹{pendingAmount} | Settled Amount: ₹{settledAmount}</p>
              </div>
            </>
          )}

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
              </Form>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={handleClose}>Close</Button>
              <Button variant="primary" onClick={handleSubmit}>{editId !== null ? "Update" : "Submit"}</Button>
            </Modal.Footer>
          </Modal>
        </Container>
      )}
    </>
  );
};

export default SplitExpense;
