import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Signup from "./components/Signup";
import Dashboard from "./components/Dashboard"; 
import LoginPage from "./components/LoginPage";

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to='/dashboard'/> } />
      <Route path="/dashboard" element={<Dashboard/ >} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<LoginPage />} />
    </Routes>
  );
};

export default App;
