import { useState, useEffect } from "react";
import API from "../services/api";
import TeamForm from "../components/TeamForm";

export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [editingTeam, setEditingTeam] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [teamEmployees, setTeamEmployees] = useState({}); // stores employees for each team
  const [expandedTeamId, setExpandedTeamId] = useState(null); // for collapsible list

  // Fetch teams
  const fetchTeams = async () => {
    try {
      const res = await API.get("/teams");
      setTeams(res.data.teams);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch teams");
    }
  };

  // Fetch employees for dropdown
  const fetchEmployees = async () => {
    try {
      const res = await API.get("/employees");
      setEmployees(res.data.employees);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch employees");
    }
  };

  // Fetch employees assigned to a specific team
  const fetchTeamEmployees = async (teamId) => {
    try {
      const res = await API.get(`/teams/${teamId}/employees`);
      setTeamEmployees((prev) => ({ ...prev, [teamId]: res.data.employees }));
    } catch (err) {
      console.error(err);
      alert("Failed to fetch assigned employees");
    }
  };

  useEffect(() => {
    fetchTeams();
    fetchEmployees();
  }, []);

  const handleAdd = () => {
    setEditingTeam(null);
    setShowForm(true);
  };

  const handleEdit = (team) => {
    setEditingTeam(team);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this team?")) return;
    try {
      await API.delete(`/teams/${id}`);
      setTeams(teams.filter((t) => t.id !== id));
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };

  const handleSubmit = async (data) => {
    try {
      if (editingTeam) {
        const res = await API.put(`/teams/${editingTeam.id}`, data);
        setTeams(
          teams.map((t) => (t.id === editingTeam.id ? res.data.team : t))
        );
      } else {
        const res = await API.post("/teams", data);
        setTeams([...teams, res.data.team]);
      }
      setShowForm(false);
    } catch (err) {
      console.error(err);
      alert("Save failed");
    }
  };

  const handleAssignEmployee = async () => {
    if (!selectedTeam || !selectedEmployeeId) return;
    try {
      await API.post("/teams/assign", {
        teamId: selectedTeam.id,
        employeeId: selectedEmployeeId,
      });

      alert("Employee assigned!");
      fetchTeamEmployees(selectedTeam.id);
      setSelectedEmployeeId("");
      setSelectedTeam(null);
    } catch (err) {
      console.error(err);
      alert("Assignment failed");
    }
  };

  const toggleTeamExpand = (teamId) => {
    setExpandedTeamId(expandedTeamId === teamId ? null : teamId);
    fetchTeamEmployees(teamId);
  };

  return (
    <div className="max-w-5xl mx-auto mt-10">
      <h1 className="text-2xl mb-4">Teams</h1>

      <button
        onClick={handleAdd}
        className="bg-green-500 text-white p-2 rounded mb-4"
      >
        Add Team
      </button>

      {showForm && (
        <TeamForm
          initialData={editingTeam}
          onSubmit={handleSubmit}
          onCancel={() => setShowForm(false)}
        />
      )}

      <table className="w-full border-collapse border mb-4">
        <thead>
          <tr className="bg-gray-200">
            <th className="border p-2">Name</th>
            <th className="border p-2">Description</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {teams.map((team) => (
            <tr key={team.id}>
              <td className="border p-2">{team.name}</td>
              <td className="border p-2">{team.description}</td>
              <td className="border p-2 flex gap-2">
                <button
                  onClick={() => handleEdit(team)}
                  className="bg-yellow-400 p-1 rounded"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(team.id)}
                  className="bg-red-500 text-white p-1 rounded"
                >
                  Delete
                </button>

                <button
                  onClick={() => setSelectedTeam(team)}
                  className="bg-blue-500 text-white p-1 rounded"
                >
                  Assign Employee
                </button>

                <button
                  onClick={() => toggleTeamExpand(team.id)}
                  className="bg-purple-500 text-white p-1 rounded"
                >
                  {expandedTeamId === team.id ? "Hide Employees" : "View Employees"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Collapsible Assigned Employees */}
      {expandedTeamId && (
        <div className="border p-4 rounded mb-3 bg-gray-100">
          <h3 className="font-bold text-lg mb-2">Assigned Employees</h3>

          {teamEmployees[expandedTeamId]?.length > 0 ? (
            <ul className="list-disc pl-5">
              {teamEmployees[expandedTeamId].map((emp) => (
                <li key={emp.id}>
                  {emp.firstName} {emp.lastName}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500">No employees assigned</p>
          )}
        </div>
      )}

      {/* Assign Employee Modal */}
      {selectedTeam && typeof selectedTeam === "object" && (
        <div className="border p-4 rounded shadow mb-4 bg-white">
          <h2 className="text-xl mb-2">Assign Employee to {selectedTeam?.name}</h2>

          <select
            className="border p-2 mr-2"
            value={selectedEmployeeId}
            onChange={(e) => setSelectedEmployeeId(e.target.value)}
          >
            <option value="">Select Employee</option>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.firstName} {emp.lastName}
              </option>
            ))}
          </select>

          <button
            onClick={handleAssignEmployee}
            className="bg-green-500 text-white p-2 rounded"
          >
            Assign
          </button>

          <button
            onClick={() => setSelectedTeam(null)}
            className="bg-gray-300 p-2 rounded ml-2"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
