
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = `${import.meta.env.VITE_API_URL}/api/students`;

function App() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "",
    age: "",
  });

  // GET: Fetch all students
  const fetchStudents = async () => {
    try {
      const response = await axios.get(API);
      setStudents(response.data);
    } catch (error) {
      console.error("Fetch error:", error);
      setMessage("Unable to load students. Check your backend.");
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Open Add Student form
  const handleAdd = () => {
    setEditId(null);
    setFormData({
      name: "",
      email: "",
      department: "",
      age: "",
    });
    setShowForm(true);
    setMessage("");
  };

  // Open Edit Student form
  const handleEdit = (student) => {
    setEditId(student.id);
    setFormData({
      name: student.name,
      email: student.email,
      department: student.department || "",
      age: student.age ?? "",
    });
    setShowForm(true);
    setMessage("");
  };

  // POST / PUT: Save student
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.department.trim() ||
      formData.age === ""
    ) {
      setMessage("Please fill in all fields.");
      return;
    }

    const studentData = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      department: formData.department.trim(),
      age: Number(formData.age),
    };

    if (!Number.isInteger(studentData.age) || studentData.age < 1) {
      setMessage("Please enter a valid age.");
      return;
    }

    try {
      if (editId !== null) {
        await axios.put(`${API}/${editId}`, studentData);
        setMessage("Student updated successfully!");
      } else {
        await axios.post(`${API}/register`, studentData);
        setMessage("Student added successfully!");
      }

      setShowForm(false);
      setEditId(null);

      setFormData({
        name: "",
        email: "",
        department: "",
        age: "",
      });

      await fetchStudents();
    } catch (error) {
      console.error("Save error:", error);
      setMessage(
        error.response?.data?.message ||
        "Unable to save student. Check the email and try again."
      );
    }
  };

  // DELETE: Remove student
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`${API}/${id}`);
      setMessage("Student deleted successfully!");
      await fetchStudents();
    } catch (error) {
      console.error("Delete error:", error);
      setMessage("Unable to delete student.");
    }
  };

  // Search students
  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase();

    return (
      student.name?.toLowerCase().includes(searchText) ||
      student.email?.toLowerCase().includes(searchText) ||
      student.department?.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="container">

      {/* Header */}
      <header>
        <h1>Student Management System</h1>
        <p>Manage your student records in one place</p>
      </header>

      {/* Dashboard Statistics */}
      <div className="stats">
        <h2>Total Students</h2>
        <p>{students.length}</p>
      </div>

      {/* Student Records */}
      <section>
        <h2>Student Records</h2>

        {/* Search and Add */}
        <div className="search-container">
          <input
            type="text"
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button className="add-btn" onClick={handleAdd}>
            + Add Student
          </button>
        </div>

        {/* Add / Edit Form */}
        {showForm && (
          <form className="student-form" onSubmit={handleSubmit}>
            <h2>{editId !== null ? "Edit Student" : "Add New Student"}</h2>

            <input
              type="text"
              name="name"
              placeholder="Student Name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <input
              type="email"
              name="email"
              placeholder="Student Email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="department"
              placeholder="Department"
              value={formData.department}
              onChange={handleChange}
              required
            />

            <input
              type="number"
              name="age"
              placeholder="Age"
              min="1"
              value={formData.age}
              onChange={handleChange}
              required
            />

            <button type="submit" className="add-btn">
              {editId !== null ? "Update Student" : "Save Student"}
            </button>

            <button
              type="button"
              className="cancel-btn"
              onClick={() => {
                setShowForm(false);
                setEditId(null);
                setMessage("");
              }}
            >
              Cancel
            </button>
          </form>
        )}

        {/* Status Message */}
        {message && <p className="message">{message}</p>}

        {/* Students Table */}
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Age</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>{student.id}</td>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.department}</td>
                    <td>{student.age}</td>

                    <td>
                      <button
                        className="edit-btn"
                        onClick={() => handleEdit(student)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(student.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center" }}>
                    No students found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default App;
