// LoginPage.js
import { FaEye, FaEyeSlash } from "react-icons/fa"; // Import icons
import "./auth.css";
import { useCallback, useEffect, useState } from "react";
import { Container, Row, Col, Form, Button } from "react-bootstrap";
import Particles from "react-tsparticles";
import { loadFull } from "tsparticles";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import { Link, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { getCurrentUser, saveSession } from "../../utils/session";
import { loginAPI } from "../../utils/ApiRequest";
import VerifyEmail from "../../components/VerifyEmail";

const Login = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  useEffect(() => {
    if (getCurrentUser()) {
      navigate("/");
    }
  }, [navigate]);

  const [values, setValues] = useState({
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
    setValues({ ...values, [e.target.name]: e.target.value });
  };

  const finishLogin = (data) => {
    saveSession(data.user, data.token);
    navigate("/");
    toast.success(data.message, toastOptions);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    const { email, password } = values;
  
    setLoading(true);
  
    try {
      const { data } = await axios.post(loginAPI, { email, password }, { withCredentials: true });
  
      if (data.success === true) {
        finishLogin(data);
      } else {
        toast.error(data.message, toastOptions);
      }
    } catch (error) {
      if (error.response?.data?.needsVerification) {
        setNeedsVerification(true);
      } else if (error.response && error.response.status === 401) {
        toast.error("Invalid email or password. Try again or reset your password.", toastOptions);
      } else {
        toast.error("Something went wrong. Please try again later.", toastOptions);
      }
    } finally {
      setLoading(false);
    }
  };
  

  const particlesInit = useCallback(async (engine) => {
    // console.log(engine);
    await loadFull(engine);
  }, []);

  const particlesLoaded = useCallback(async (container) => {
    // await console.log(container);
  }, []);

  return (
    <div style={{ position: "relative", overflow: "hidden" }}>
      <Particles
        id="tsparticles"
        init={particlesInit}
        loaded={particlesLoaded}
        options={{
          background: {
            color: {
              value: "#000",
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
              value: "#ffcc00",
            },
            shape: {
              type: "circle",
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
          position: "absolute",
          zIndex: -1,
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
        }}
      />
      <Container
        className="mt-5"
        style={{ position: "relative", zIndex: "2 !important" }}
      >
          <Row>
          <h1 className="text-center mt-5">
                <AccountBalanceWalletIcon
                  sx={{ fontSize: 40, color: "white" }}
                  className="text-center"
                />
              </h1>
              <h1 className="text-center text-white">Welcome to Expense Management System</h1>
              <h2 className="text-white text-center ">Login</h2>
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
                <Form.Group controlId="formBasicEmail" className="mt-3" >
                  <Form.Label className="text-white">Email address</Form.Label>
                  <div className="password-field">
                  <Form.Control
                    type="email"
                    placeholder="Enter email"
                    name="email"
                    onChange={handleChange}
                    value={values.email}
                  />
                  </div>
                </Form.Group>

                <Form.Group controlId="formBasicPassword" className="mt-3">
                    <Form.Label className="text-white">Password</Form.Label>
                    <div className="password-field">
                      <Form.Control
                        type={showPassword ? "text" : "password"}
                        name="password"
                        placeholder="Password"
                        onChange={handleChange}
                        value={values.password}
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
                  <Link to="/forgotPassword" className="text-white lnk">
                    Forgot Password?
                  </Link>

                  <Button
                    type="submit"
                    className=" text-center mt-3 btnStyle"
                    onClick={!loading ? handleSubmit : null}
                    disabled={loading}
                  >
                    {loading ? "Signin…" : "Login"}
                  </Button>

                  <p className="mt-3" style={{ color: "#9d9494" }}>
                    Don't Have an Account?{" "}
                    <Link to="/register" className="text-white lnk">
                      Register
                    </Link>
                  </p>
                </div>
              </Form>
              )}
            </Col>
          </Row>
        <ToastContainer />
      </Container>
    </div>
  );
};

export default Login;
