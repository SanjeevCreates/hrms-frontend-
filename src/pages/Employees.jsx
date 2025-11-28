import { useState, useEffect } from "react";
import API from "../services/api";
import EmployeeForm from "../components/EmployeeForm";

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);

  const fetchEmployees = async () => {
    try {
      const res = await API.get("/employees");
      setEmployees(res.data.employees);
    } catch (err) {
      console.error("Failed to fetch employees",err);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    fetchEmployees();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    await API.delete(`/employees/${id}`);
    setEmployees(employees.filter((emp) => emp.id !== id));
  };

  const handleSubmit = async (data) => {
    try {
      if (editingEmployee) {
        const res = await API.put(`/employees/${editingEmployee.id}`, data);
        setEmployees(
          employees.map((e) =>
            e.id === editingEmployee.id ? res.data.employee : e
          )
        );
      } else {
        const res = await API.post("/employees", data);
        setEmployees([...employees, res.data.employee]);
      }

      setShowForm(false);
      setEditingEmployee(null);
    } catch (err) {
      alert("Failed to save employee",err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl mb-4">Employees</h1>

      <button
        onClick={() => {
          setEditingEmployee(null);
          setShowForm(true);
        }}
        className="bg-green-600 text-white px-4 py-2 rounded mb-4"
      >
        + Add Employee
      </button>

      {showForm && (
        <EmployeeForm
          initialData={editingEmployee}
          onSubmit={handleSubmit}
          onCancel={() => setShowForm(false)}
        />
      )}

      <table className="w-full border">
        <thead>
          <tr className="bg-gray-200">
            <th className="border p-2">First Name</th>
            <th className="border p-2">Last Name</th>
            <th className="border p-2">Email</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((emp) => (
            <tr key={emp.id}>
              <td className="border p-2">{emp.firstName}</td>
              <td className="border p-2">{emp.lastName}</td>
              <td className="border p-2">{emp.email}</td>
              <td className="border p-2 flex gap-2">
                <button
                  className="bg-yellow-400 p-1 rounded"
                  onClick={() => {
                    setEditingEmployee(emp);
                    setShowForm(true);
                  }}
                >
                  Edit
                </button>
                <button
                  className="bg-red-500 text-white p-1 rounded"
                  onClick={() => handleDelete(emp.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
