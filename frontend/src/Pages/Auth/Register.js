// SignupPage.js
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useCallback, useEffect, useState } from "react";
import { Container, Row, Col, Form, Button } from 'react-bootstrap';
import "./auth.css";
import Particles from "react-tsparticles";
import { loadFull } from "tsparticles";
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import { Link, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import axios from "axios";
import { getCurrentUser, saveSession } from "../../utils/session";
import VerifyEmail from "../../components/VerifyEmail";

const registerAPI = "https://spendwise-8rk4.onrender.com/api/auth/register"; // Ensure this is the correct URL

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (getCurrentUser()){
      navigate('/');
    }
  }, [navigate]);

  const particlesInit = useCallback(async (engine) => {
    await loadFull(engine);
  }, []);

  const particlesLoaded = useCallback(async (container) => {
    // Can be used for debugging particles
  }, []);

  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
  });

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues(prevValues => ({
      ...prevValues,
      [name]: value
    }));
  };

  const finishLogin = (data) => {
    saveSession(data.user, data.token);
    navigate("/");
    toast.success(data.message, toastOptions);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { name, email, password } = values;

    setLoading(true);  // Set loading to true before making the request

    try {
      const { data } = await axios.post(registerAPI, {
        name,
        email,
        password
      });

      if (data.needsVerification) {
        setNeedsVerification(true);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong. Please try again.", toastOptions);
    } finally {
      setLoading(false);  // Reset loading state after the request
    }
  };

  return (
    <>
      <div style={{ position: 'relative', overflow: 'hidden' }}>
        <Particles
          id="tsparticles"
          init={particlesInit}
          loaded={particlesLoaded}
          options={{
            background: {
              color: {
                value: '#000',
              },
            },
            fpsLimit: 60,
            particles: {
              number: {
                value: 200,
                density: {
                  enable: true,
                  value_area: 800,
                },
              },
              color: {
                value: '#ffcc00',
              },
              shape: {
                type: 'circle',
              },
              opacity: {
                value: 0.5,
                random: true,
              },
              size: {
                value: 3,
                random: { enable: true, minimumValue: 1 },
              },
              links: {
                enable: false,
              },
              move: {
                enable: true,
                speed: 2,
              },
              life: {
                duration: {
                  sync: false,
                  value: 3,
                },
                count: 0,
                delay: {
                  random: {
                    enable: true,
                    minimumValue: 0.5,
                  },
                  value: 1,
                },
              },
            },
            detectRetina: true,
          }}
          style={{
            position: 'absolute',
            zIndex: -1,
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
          }}
        />
        <Container className="mt-5" style={{ position: 'relative', zIndex: "2 !important", color: "white !important" }}>
          <Row>
            <h1 className="text-center">
              <AccountBalanceWalletIcon sx={{ fontSize: 40, color: "white" }} className="text-center" />
            </h1>
            <h1 className="text-center text-white">Welcome to Expense Management System</h1>
            <h2 className="text-white text-center mt-4">Registration</h2>
          </Row>
          <Row>
            <Col xs={12} md={6} className="text-center">
            <img
                src="./logo.jpg"
                alt="Logo"
                className="auth-logo" />
            </Col>
            <Col xs={12} md={6}>
              {needsVerification ? (
                <VerifyEmail email={values.email} password={values.password} onVerified={finishLogin} />
              ) : (
              <Form className="auth-form">
                <Form.Group controlId="formBasicName" className="mt-3">
                  <Form.Label className="text-white">Name</Form.Label>
                  <div className="password-field">
                  <Form.Control type="text" name="name" placeholder="Full name" value={values.name} onChange={handleChange} />
                  </div>
                </Form.Group>
                <Form.Group controlId="formBasicEmail" className="mt-3">
                  <Form.Label className="text-white">Email address</Form.Label>
                  <div className="password-field">
                  <Form.Control type="email" name="email" placeholder="Enter email" value={values.email} onChange={handleChange} />
                  </div>
                </Form.Group>

                <Form.Group controlId="formBasicPassword" className="mt-3">
                <Form.Label className="text-white">Password</Form.Label>
                <div className="password-field">
                  <Form.Control
                    type={showPassword ? "text" : "password"} // Toggle between text & password
                    name="password"
                    placeholder="Password"
                    value={values.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </Form.Group>

              <div className="mt-4 d-flex flex-column align-items-center">
                  <Link to="/forgotPassword" className="text-white lnk">Forgot Password?</Link>
                  <Button
                    type="submit"
                    className="text-center mt-3 btnStyle"
                    onClick={(e) => !loading && handleSubmit(e)}
                    disabled={loading}
                  >
                    {loading ? "Registering..." : "Signup"}
                  </Button>

                  <p className="mt-3" style={{ color: "#9d9494" }}>Already have an account? <Link to="/login" className="text-white lnk">Login</Link></p>
                </div>
              </Form>
              )}
            </Col>
          </Row>
          <ToastContainer />
        </Container>
      </div>
    </>
  );
};

export default Register;
