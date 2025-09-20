import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function SignupPage() {
  const [walletAddress, setWalletAddress] = useState("");
  const [password, setPassword] = useState("");
  const [userType, setUserType] = useState("");

  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const location = useLocation

  useEffect(() => {
    if (location.state?.wallet) {
      console.log("✅ Wallet from navigate:", location.state.wallet);
      setWalletAddress(location.state.wallet);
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

  // helper to validate single field
  const validateField = (name, value) => {
    let msg = "";
    if (name === "password") {
      if (!value.trim()) msg = "Password is required";
      else if (value.length < 8) msg = "Password must be at least 8 characters";
    }
        if (name === "userType" && !value.trim()) msg = "Please select a role";

    setErrors((prev) => ({ ...prev, [name]: msg }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    
    if (!password.trim()) {
      newErrors.password = "Password is required";
    } else if (password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }
        if (!userType.trim()) newErrors.userType = "Please select a role";

    setErrors(newErrors);

   
    if (Object.keys(newErrors).length > 0){
      
      return;
    } else{

    try {
      const res = await axios.post(
        "http://localhost:8000/signup",
        {
          userid: walletAddress,
          password: password,
          role: userType,
        },
        { withCredentials: true }
      );

     

      
      setWalletAddress("");
      setPassword("");
      setUserType("");
      setErrors({});
      
      toast.success("Signup Successfull");
      console.log(" Signup  success:", res.data);
      setTimeout(() => {
        navigate("/login")
       
      }, 2000);
      
    } catch (err) {
      console.error("Signup error:", err.response?.data || err.message);
      toast.error(" Signup Failed");
    }}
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
            onClick={() => navigate("/login")}
          >
            LOG IN
          </button>
        </div>

        {/* Right Panel */}
        <div className="w-1/2 p-10 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Create Account
          </h2>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* User ID */}
            <div>
              <input
                type="text"
                placeholder="Wallet Address"
                value={walletAddress}
                readOnly
                className="w-full px-4 py-2  m-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              
            </div>

            {/* Password */}
            <div>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  validateField("password", e.target.value);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
               <p className="text-red-500 text-sm mt-1 min-h-[1.25rem]">
    {errors.password || ""}
  </p>
            </div>

            {/* User Type */}
            <div>
              <select
                value={userType}
                onChange={(e) => {
                  setUserType(e.target.value);
                  validateField("userType", e.target.value);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="">Select Option</option>
                <option value="consumer">Consumer</option>
                <option value="farmer">Farmer</option>
              </select>
              <p className="text-red-500 text-sm mt-1 min-h-[1.25rem]">
    {errors.userType || ""}
  </p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full py-2 bg-purple-700 text-white font-semibold rounded-md hover:bg-purple-800 transition"
            >
              SIGN UP
            </button>
          </form>
        </div>
      </div>
       
       {/* Toast container  */}
      <div style={{ padding: "20px" }}>
        {/* Toast container must be included once in your app */}
        <ToastContainer position="top-right" autoClose={2000} />
      </div>

    </div>
  );
}
