import React from 'react';
import "./App.css";
import {BrowserRouter, Routes, Route} from "react-router-dom";
import Login from './Pages/Auth/Login';
import Register from './Pages/Auth/Register';
// App.js
import 'bootstrap/dist/css/bootstrap.min.css';
import Home from './Pages/Home/Home';
import SetAvatar from './Pages/Avatar/setAvatar';
import SplitExpense from "./Pages/SplitExpense/SplitExpense";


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
        </Routes>
      </BrowserRouter>
      </div>
  )
}

export default App