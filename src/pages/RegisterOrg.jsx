import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

export default function RegisterOrg() {
  const [orgName, setOrgName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Register Organisation
      const res = await API.post("/auth/register", { orgName, email, password });

      if (!res.data?.token)
        throw new Error("No token received after registration");

      // Store JWT for instant login
      localStorage.setItem("token", res.data.token);

      // 🚀 Redirect user to employees page instantly
      navigate("/employees");
    } catch (err) {
      console.error("Registration failed:", err);
      alert(err?.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-6 border rounded shadow bg-white">
      <h1 className="text-2xl mb-4 font-semibold text-center">
        Register Organisation
      </h1>

      <form onSubmit={handleRegister} className="flex flex-col gap-4">
        <input
          type="text"
          placeholder="Organisation Name"
          className="border p-2 rounded"
          value={orgName}
          onChange={(e) => setOrgName(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Admin Email"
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

        <button
          className="bg-green-600 text-white p-2 rounded hover:bg-green-700 transition disabled:bg-gray-400"
          disabled={loading}
        >
          {loading ? "Registering..." : "Register"}
        </button>
      </form>

      <p className="mt-4 text-sm text-center">
        Already have an account?{" "}
        <Link to="/login" className="text-blue-600 underline">
          Login
        </Link>
      </p>
    </div>
  );
}
