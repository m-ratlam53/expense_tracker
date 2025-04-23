import React from 'react';
import "./App.css";
import {BrowserRouter, Routes, Route} from "react-router-dom";
import Login from './Pages/Auth/Login';
import Register from './Pages/Auth/Register';
import 'bootstrap/dist/css/bootstrap.min.css';
import Home from './Pages/Home/Home';
import SetAvatar from './Pages/Avatar/setAvatar';
import SplitExpense from "./Pages/SplitExpense/SplitExpense";
import ForgotPassword from "./Pages/ForgotPassword/ForgotPassword";
import VerifyOTP from "./Pages/ForgotPassword/VerifyOTP";
import ResetPassword from "./Pages/ForgotPassword/ResetPassword";
import ProtectedRoute from "./components/ProtectedRoute";

const App = () => {
  return (
      <div className="App">
      <BrowserRouter future={{ v7_relativeSplatPath: true, v7_startTransition: true }} >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/setAvatar" element={<SetAvatar />} />
          <Route path="/split-expense" element={<SplitExpense />} />
          <Route path="/forgotPassword" element={<ForgotPassword />} />
          <Route path="/verify-otp" element={<ProtectedRoute allowedKey="canAccessOtp"><VerifyOTP /></ProtectedRoute>} />
          <Route path="/reset-password" element={<ProtectedRoute allowedKey="canAccessReset"><ResetPassword /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
      </div>
  )
}

export default App