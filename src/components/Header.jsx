import { Link, useNavigate } from "react-router-dom";

export default function Header() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login"; // HARD redirect
  };

  return (
    <header className="flex justify-between items-center p-4 bg-blue-600 text-white">
      <h1 className="text-xl font-bold">HRMS Dashboard</h1>

      {token && (
        <nav className="flex gap-6">
          <Link to="/employees">Employees</Link>
          <Link to="/teams">Teams</Link>
          <button onClick={handleLogout} className="bg-red-500 px-3 py-1 rounded">
            Logout
          </button>
        </nav>
      )}
    </header>
  );
}
