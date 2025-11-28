import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/auth/login", { email, password });

      if (!res.data?.token) {
        throw new Error("Token not received from server");
      }

      localStorage.setItem("token", res.data.token);

      // 🔥 Important: ensures ProtectedRoute re-checks auth
      window.dispatchEvent(new Event("storage"));

      // redirect successfully to EMPLOYEES page
      navigate("/employees", { replace: true });

    } catch (err) {
      console.error("Login failed:", err?.response?.data || err.message);
      alert(err?.response?.data?.error || "Login failed");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-6 border rounded shadow bg-white">
      <h1 className="text-2xl mb-4 font-semibold">Login</h1>
      <form onSubmit={handleLogin} className="flex flex-col gap-3">
        <input
          type="email"
          placeholder="Email"
          className="border p-2 rounded"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          className="border p-2 rounded"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
          Login
        </button>
      </form>

      <p className="mt-4 text-sm">
        New user?{" "}
        <Link to="/register" className="text-blue-600 underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}
