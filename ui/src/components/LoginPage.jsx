import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function LoginPage() {
  const [walletAddress, setWalletAddress] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(""); // for password error

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (location.state?.wallet) {
      console.log("✅ Wallet from navigate:", location.state.wallet);
      setWalletAddress(location.state.wallet);

      // Save wallet to localStorage
      localStorage.setItem("wallet", location.state.wallet);
    } else {
      const savedWallet = localStorage.getItem("wallet");
      if (savedWallet) {
        console.log("♻️ Loaded wallet from localStorage:", savedWallet);
        setWalletAddress(savedWallet);
      } else {
        console.log("⚠️ No wallet received in location.state");
      }
    }
  }, [location.state?.wallet]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // validate password
    if (!password.trim()) {
      setError("Password is required");
      return;
    } else {
      setError("");
    }

    try {
      const res = await axios.post(
        "http://localhost:8000/login",
        {
          userid: walletAddress, // backend expects userid
          password: password,
        },
        { withCredentials: true } // send/receive cookies
      );

     
      toast.success("Login Successfull");
      console.log(" Login success:", res.data);
      setTimeout(() => {
        navigate("/dashboard");
       
      }, 1000);
      
    } catch (err) {
      console.error(" Login error:", err.response?.data || err.message);
      toast.error(`Login Failed: ${err.response?.data || err.message}`);
    }

    // reset password field only (wallet stays)
    setPassword("");
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-gray-100 to-blue-100 px-4">
      <div className="bg-white rounded-xl shadow-lg overflow-hidden w-full max-w-4xl flex">
        {/* Left Panel */}
        <div className="w-1/2 bg-gradient-to-tr from-indigo-600 to-purple-600 text-white p-10 flex flex-col justify-center rounded-tr-[10rem]">
          <h2 className="text-3xl font-bold mb-4">Welcome Back!</h2>
          <p className="text-sm mb-6">
            Enter your personal details to use all of site features
          </p>
          <button
            className="px-6 py-2 border border-white text-white font-semibold rounded-full hover:bg-white hover:text-indigo-600 transition"
            onClick={() => navigate("/signup")}
          >
            SIGN UP
          </button>
        </div>

        {/* Right Panel */}
        <div className="w-1/2 p-10 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Log In</h2>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Wallet address (read-only) */}
            <input
              type="text"
              placeholder="Wallet Address"
              value={walletAddress}
              onChange={(e) => setWalletAddress(e.target.value)} // allow editing
              // readOnly
              className="w-full px-4 m-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            />

            {/* Password input */}
            <div>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (e.target.value.trim()) setError("");
                }}
                className="w-full px-4 py-2 m-4 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              {/* error message */}
              <p className="text-red-500 text-sm mt-1 min-h-[1.25rem]">
                {error}
              </p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full py-2 bg-purple-700 text-white font-semibold rounded-md hover:bg-purple-800 transition"
            >
              Login
            </button>
          </form>
        </div>
      </div>

             {/* Toast container  */}
      <div style={{ padding: "20px" }}>
        {/* Toast container must be included once in your app */}
        <ToastContainer position="top-right" autoClose={1000} />
      </div>
      
    </div>
  );
}
