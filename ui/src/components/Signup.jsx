import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function SignupPage() {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [userType, setUserType] = useState("");

  const navigate=useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form data:", { userId, password, userType });
    setUserId("");
    setPassword('');
    setUserType("");
    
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
          <button className="px-6 py-2 border border-white text-white font-semibold rounded-full hover:bg-white hover:text-indigo-600 transition"
          onClick={() => navigate("/login")}>
            SIGN IN
          </button>
        </div>

        {/* Right Panel */}
        <div className="w-1/2 p-10 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            Create Account
          </h2>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="User ID"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            />

            <select
              value={userType}
              onChange={(e) => setUserType(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">Select Option</option>
              <option value="consumer">Consumer</option>
              <option value="farmer">Farmer</option>
            </select>

            <button
              type="submit"
              className="w-full py-2 bg-purple-700 text-white font-semibold rounded-md hover:bg-purple-800 transition"
            >
              SIGN UP
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
