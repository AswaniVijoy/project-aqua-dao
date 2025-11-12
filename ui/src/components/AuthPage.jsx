import React, { useState } from "react";
import "./AuthPage.css";

const AuthPage = () => {
  const [isActive, setIsActive] = useState(false);

  return (
    <div className="auth-container">
      <div className={`auth-card ${isActive ? "active" : ""}`}>
        {/* Sign In Form */}
        <div className="form-box sign-in">
          <h2>Sign In</h2>
          <form>
            <div className="input-box">
              <input type="email" required />
              <label>Email</label>
            </div>
            <div className="input-box">
              <input type="password" required />
              <label>Password</label>
            </div>
            <button type="submit" className="btn">Login</button>
          </form>
        </div>

        {/* Sign Up Form */}
        <div className="form-box sign-up">
          <h2>Create Account</h2>
          <form>
            <div className="input-box">
              <input type="text" required />
              <label>Name</label>
            </div>
            <div className="input-box">
              <input type="email" required />
              <label>Email</label>
            </div>
            <div className="input-box">
              <input type="password" required />
              <label>Password</label>
            </div>
            <button type="submit" className="btn">Sign Up</button>
          </form>
        </div>

        {/* Overlay Panels */}
        <div className="overlay">
          <div className="overlay-panel overlay-left">
            <h2>Welcome Back!</h2>
            <p>Enter your credentials to access all site features.</p>
            <button className="btn ghost" onClick={() => setIsActive(false)}>
              Sign In
            </button>
          </div>

          <div className="overlay-panel overlay-right">
            <h2>Hello, Friend!</h2>
            <p>Enter your details and start your journey with us.</p>
            <button className="btn ghost" onClick={() => setIsActive(true)}>
              Sign Up
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
