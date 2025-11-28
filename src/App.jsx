import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import Login from "./pages/Login";
import RegisterOrg from "./pages/RegisterOrg";
import Employees from "./pages/Employees";
import Teams from "./pages/Teams";
import Header from "./components/Header";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const location = useLocation();

  // 🔥 Listen for token updates from Login.jsx
  useEffect(() => {
    const syncToken = () => setToken(localStorage.getItem("token"));
    window.addEventListener("storage", syncToken);
    return () => window.removeEventListener("storage", syncToken);
  }, []);

  const PrivateRoute = ({ children }) => {
    return token ? children : <Navigate to="/login" replace />;
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Show header only when logged in */}
      {token && <Header />}

      <Routes>
        {/* Login / Register redirect handling */}
        <Route
          path="/login"
          element={!token ? <Login /> : <Navigate to="/employees" replace />}
        />
        <Route
          path="/register"
          element={!token ? <RegisterOrg /> : <Navigate to="/employees" replace />}
        />

        {/* Protected pages */}
        <Route
          path="/employees"
          element={
            <PrivateRoute>
              <Employees />
            </PrivateRoute>
          }
        />
        <Route
          path="/teams"
          element={
            <PrivateRoute>
              <Teams />
            </PrivateRoute>
          }
        />

        {/* Default fallback */}
        <Route path="*" element={<Navigate to={token ? "/employees" : "/login"} replace />} />
      </Routes>
    </div>
  );
}

export default App;
