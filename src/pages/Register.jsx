import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

function Register() {
  const { registerUser } = useContext(AuthContext);
  let navigate = useNavigate();

  const handleSumbit = (e) => {
    e.preventDefault();
    registerUser(e, navigate);
  };
  return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold">Register</h2>
          <p className="text-sm text-zinc-400">Welcome to BrokeFlix</p>
        </div>
        
        <form onSubmit={handleSumbit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="register-username" className="block text-sm font-medium text-zinc-300">name</label>
            <input
              id="register-username"
              type="text"
              name="username"
              placeholder="enter name"
              required
              className="w-full bg-zinc-950 text-white text-sm rounded-lg px-3.5 py-2.5 border border-zinc-700 placeholder:text-zinc-500 focus:outline-none focus:border-red-600 transition"
            />
          </div>

          <div>
            <label htmlFor="register-email" className="block text-sm font-medium text-zinc-300">email</label>
            <input
              id="register-email"
              type="email"
              name="email"
              placeholder="example@mail.com"
              require
              className="w-full bg-zinc-950 text-white text-sm rounded-lg px-3.5 py-2.5 border border-zinc-700 placeholder:text-zinc-500 focus:outline-none focus:border-red-600 transition"
            />
          </div>

          <div>
            <label htmlFor="register-password" className="block text-sm font-medium text-zinc-300">password</label>
            <input
              id="register-password"
              type="password"
              name="password"
              placeholder="enter password"
              required
              className="w-full bg-zinc-950 text-white text-sm rounded-lg px-3.5 py-2.5 border border-zinc-700 placeholder:text-zinc-500 focus:outline-none focus:border-red-600 transition"
            />
          </div>

          <div className="pt-2">
            <button type="submit" className="w-full bg-red-600 hover:bg-red-500 text-white text-sm font-semibold py-2.5 rounded-lg transition cursor-pointer">Register</button>
          </div>
          

          <p className="text-center text-sm text-zinc-400 pt-2">
            already have an acc? login: <Link to="/login" className="text-red-500 hover:text-red-400 font-medium underline transition">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Register;
