// Home.js
import React, { useEffect, useState } from "react";
import Header from "../../components/Header";
import { useNavigate } from "react-router-dom";
import { Button, Form, Container, Row, Col} from "react-bootstrap";
import "./home.css";
import { addTransaction, getTransactions, deleteTransactions, editTransactions} from "../../utils/ApiRequest";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Spinner from "../../components/Spinner";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import BarChartIcon from "@mui/icons-material/BarChart";
import Analytics from "./Analytics";
import ModelForm from "./ModelForm";
import TransactionCard from "./TransactionCard";

const Home = () => {
  const navigate = useNavigate();
  const toastOptions = {
    position: "bottom-right",
    autoClose: 2000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: false,
    draggable: true,
    progress: undefined,
    theme: "dark",
  };

  const [cUser, setcUser] = useState();
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [refresh, setRefresh] = useState(false);
  const [frequency, setFrequency] = useState("7");
  const [type, setType] = useState("all");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [view, setView] = useState("table");
  const [show, setShow] = useState(false);
  const [editTxn, setEditTxn] = useState(null);

  const handleStartChange = (date) => {
    console.log("Start Date =>", startDate, "| Type:", typeof startDate);
    setStartDate(date);
  };
  
  const handleEndChange = (date) => {
    console.log("End Date =>", endDate, "| Type:", typeof endDate);
    setEndDate(date);
  };
  
  const handleClose = () => {
    setShow(false);
    setEditTxn(null);
  };
  const handleShow = () => setShow(true);

  useEffect(() => {
    const avatarFunc = async () => {
      if (localStorage.getItem("user")) {
        const user = JSON.parse(localStorage.getItem("user"));
        if (user.isAvatarImageSet === false || user.avatarImage === "") {
          navigate("/setAvatar");
        }
        setcUser(user);
        setRefresh(true);
      } else {
        navigate("/login");
      }
    };
    avatarFunc();
  }, [navigate]);

  const [values, setValues] = useState({
    title: "",
    amount: "",
    description: "",
    category: "",
    date: "",
    transactionType: "",
  });


  const handleChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };

const handleChangeFrequency = (e) => {
    setFrequency(e.target.value);
  };
  
  const handleSetType = (e) => {
    setType(e.target.value);
  };
  
  const handleReset = () => {
    setType("all");
    setStartDate(null);
    setEndDate(null);
    setFrequency("7");
  };

  const handleSubmit = async (formValues) => {
    const { title, amount, description, category, date, transactionType } = formValues;
  
    if (!title || !amount || !description || !category || !date || !transactionType) {
      toast.error("Please enter all the fields", toastOptions);
      return;
    }
  
    try {
      setLoading(true);
  
      if (editTxn) {
        // Edit Mode
        const { data } = await axios.put(`${editTransactions}/${editTxn._id}`, {
          ...formValues,
        });
  
        if (data.success) {
          toast.success("Transaction updated", toastOptions);
        } else {
          toast.error("Update failed", toastOptions);
        }
      } else {
        // Add Mode
        const { data } = await axios.post(addTransaction, {
          ...formValues,
          userId: cUser._id,
        });
  
        if (data.success) {
          toast.success(data.message, toastOptions);
        } else {
          toast.error(data.message, toastOptions);
        }
      }
  
      setRefresh((prev) => !prev);
      setShow(false);
      setEditTxn(null);
  
    } catch (error) {
      toast.error("Something went wrong", toastOptions);
    } finally {
      setLoading(false);
    }
  };
  

  const handleDelete = async (id) => {
    try {
      setLoading(true);
      const { data } = await axios.post(`${deleteTransactions}/${id}`, { 
        userId: cUser._id });
      if (data.success) {
        toast.success("Transaction deleted", toastOptions);
        setRefresh(!refresh);
      }
    } catch (err) {
      toast.error("Something went wrong", toastOptions);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchAllTransactions = async () => {
      try {
        setLoading(true);
        const { data } = await axios.post(getTransactions, {
          userId: cUser._id,
          frequency: frequency,
          startDate: startDate,
          endDate: endDate,
          type: type,
        });
        setTransactions(data.transactions);
      } catch (err) {
        setTransactions([]);
      } finally {
        setLoading(false);
      }
    };
    if (cUser) fetchAllTransactions();
  }, [refresh, frequency, endDate, type, startDate, cUser]);

  const handleTableClick = (e) => {
    setView("table");
  };

  const handleChartClick = (e) => {
    setView("chart");
  };

  useEffect(() => {
    if (editTxn) {
      setValues({
        title: editTxn.title || "",
        amount: editTxn.amount || "",
        description: editTxn.description || "",
        category: editTxn.category || "",
        date: editTxn.date ? editTxn.date.slice(0, 10) : "",
        transactionType: editTxn.transactionType || "",
      });
    }
  }, [editTxn]);

  return (
    <>
      <Header />
      {loading ? (
        <Spinner />
      ) : (
        <>
          <Container style={{ position: "relative", zIndex: "2 !important" }}>
            <div className="filterRow">
              <div className="text-white">
                <Form.Group className="mb-3" controlId="formSelectFrequency">
                  <Form.Label>Select Frequency</Form.Label>
                  <Form.Select name="frequency" value={frequency} onChange={handleChangeFrequency}>
                    <option value="7">Last Week</option>
                    <option value="30">Last Month</option>
                    <option value="365">Last Year</option>
                    <option value="custom">Custom</option>
                  </Form.Select>
                </Form.Group>
              </div>

              <div className="text-white type">
                <Form.Group className="mb-3" controlId="formSelectType">
                  <Form.Label>Type</Form.Label>
                  <Form.Select name="type" value={type} onChange={handleSetType}>
                    <option value="all">All</option>
                    <option value="expense">Expense</option>
                    <option value="Income">Income</option>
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
                  onClick={handleChartClick}
                  className={`${view === "chart" ? "iconActive" : "iconDeactive"}`}
                />
              </div>

              <button className="split-expense-button" onClick={() => navigate("/split-expense")}>Split Expense</button>

              <div>
                <Button onClick={handleShow} className="addNew">Add New</Button>
                <Button onClick={handleShow} className="mobileBtn">+</Button>
              </div>

              <ModelForm
                isShow={show}
                handleClose={handleClose}
                handleSubmit={handleSubmit}
                handleChange={handleChange}
                transaction={editTxn}
              />
            </div>

            {frequency === "custom" && (
              <div className="date">
                <div className="form-group">
                  <label htmlFor="startDate" className="text-white">Start Date:</label>
                  <DatePicker selected={startDate} onChange={handleStartChange} selectsStart startDate={startDate} endDate={endDate} />
                </div>
                <div className="form-group">
                  <label htmlFor="endDate" className="text-white">End Date:</label>
                  <DatePicker selected={endDate} onChange={handleEndChange} selectsEnd startDate={startDate} endDate={endDate} minDate={startDate} />
                </div>
              </div>
            )}

            <div className="containerBtn">
              <Button variant="primary" onClick={handleReset}>Reset Filter</Button>
            </div>

            {view === "table" ? (
              <Row >
                {transactions.map((txn) => (
                    <Col key={txn._id} md={6} lg={4}>
                    <TransactionCard
                      transaction={txn}
                      onEdit={() => {
                        setEditTxn(txn);
                        setShow(true);
                      }}
                      onDelete={() => handleDelete(txn._id)}
                    />
                    </Col>
                ))}
              </Row>
            ) : (
              <Analytics transactions={transactions} user={cUser} />
            )}

            <ToastContainer />
          </Container>
        </>
      )}
    </>
  );
};

export default Home;
