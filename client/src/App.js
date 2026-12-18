
import React, { useState, useEffect, useCallback } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate
} from "react-router-dom";

import Register from "./components/register";
import Login from "./components/login";
import Dashboard from "./components/dashboard";
import AddMedicine from "./components/addmedicine";
import EditMedicine from "./components/editmedicine";
import Navbar from "./components/navbar";

import {
  registerUser,
  loginUser,
  getMedicines,
  addMedicine,
  updateMedicine,
  deleteMedicine,
  markMedicineTaken
} from "./service/apiService";

import "./App.css";

function AppContent() {
  const navigate = useNavigate();

  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  const [medicines, setMedicines] = useState([]);
  const [selectedMedicine, setSelectedMedicine] = useState(null);

  const token = localStorage.getItem("token");

  // FETCH MEDICINES
  const fetchMedicines = useCallback(async () => {
    if (!token) return;

    try {
      const response = await getMedicines(token);

      setMedicines(response.data);
      console.log("Fetched medicines:", response.data);

    } catch (error) {
      console.error("Fetch medicines error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to fetch medicines"
      );
    }
  }, [token]);

  useEffect(() => {
    if (isLoggedIn && token) {
      fetchMedicines();
    }
  }, [isLoggedIn, token, fetchMedicines]);

  // REGISTER
  const handleRegister = async (userData) => {
    try {
      await registerUser(userData);

      alert("Registration successful");
      navigate("/login");

    } catch (error) {
      console.error("Register error:", error);

      alert(
        error.response?.data?.message ||
        "Registration failed"
      );
    }
  };

  // LOGIN
  const handleLogin = async (loginData) => {
    try {
      const response = await loginUser(loginData);

      const receivedToken = response.data.token;

      if (!receivedToken) {
        throw new Error("Token not received from server");
      }

      localStorage.setItem("token", receivedToken);

      setIsLoggedIn(true);

      alert("Login successful");
      navigate("/dashboard");

    } catch (error) {
      console.error("Login Error:", error);
      console.error(
        "Backend Response:",
        error.response?.data
      );
      console.error(
        "Status:",
        error.response?.status
      );

      alert(
        error.response?.data?.message ||
        error.message ||
        "Login failed"
      );
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");

    setIsLoggedIn(false);
    setMedicines([]);
    setSelectedMedicine(null);

    navigate("/login");
  };

  // ADD MEDICINE
  const handleAddMedicine = async (medicineData) => {
    try {
      await addMedicine(medicineData, token);

      alert("Medicine added successfully");

      await fetchMedicines();

      navigate("/dashboard");

    } catch (error) {
      console.error("Add medicine error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to add medicine"
      );
    }
  };

  // EDIT MEDICINE PAGE
  const handleEditMedicine = (medicine) => {
    setSelectedMedicine(medicine);
    navigate("/editmedicine");
  };

  // UPDATE MEDICINE
  const handleUpdateMedicine = async (id, updatedData) => {
    try {
      await updateMedicine(id, updatedData, token);

      alert("Medicine updated successfully");

      setSelectedMedicine(null);

      await fetchMedicines();

      navigate("/dashboard");

    } catch (error) {
      console.error("Update medicine error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to update medicine"
      );
    }
  };

  // DELETE MEDICINE
  const handleDeleteMedicine = async (id) => {
    if (window.confirm("Delete this medicine?")) {
      try {
        await deleteMedicine(id, token);

        alert("Medicine deleted successfully");

        await fetchMedicines();

      } catch (error) {
        console.error("Delete medicine error:", error);

        alert(
          error.response?.data?.message ||
          "Unable to delete medicine"
        );
      }
    }
  };

  // MARK AS TAKEN
  const handleTaken = async (id) => {
    try {
      await markMedicineTaken(id, token);

      alert("Medicine marked as Taken");

      await fetchMedicines();

    } catch (error) {
      console.error("Mark as taken error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to update medicine status"
      );
    }
  };

  return (
    <>
      {isLoggedIn && (
        <Navbar
          onDashboard={() => navigate("/dashboard")}
          onLogout={handleLogout}
        />
      )}

      <Routes>
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route
          path="/register"
          element={
            <Register
              onRegister={handleRegister}
              onLogin={() => navigate("/login")}
            />
          }
        />

        <Route
          path="/login"
          element={
            <Login
              onLogin={handleLogin}
              onRegister={() => navigate("/register")}
            />
          }
        />

        <Route
          path="/dashboard"
          element={
            isLoggedIn ? (
              <Dashboard
                medicines={medicines}
                onAdd={() => navigate("/addmedicine")}
                onEdit={handleEditMedicine}
                onDelete={handleDeleteMedicine}
                onTaken={handleTaken}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/addmedicine"
          element={
            isLoggedIn ? (
              <AddMedicine
                onSave={handleAddMedicine}
                onCancel={() => navigate("/dashboard")}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route
          path="/editmedicine"
          element={
            isLoggedIn && selectedMedicine ? (
              <EditMedicine
                medicine={selectedMedicine}
                onUpdate={handleUpdateMedicine}
                onCancel={() => navigate("/dashboard")}
              />
            ) : (
              <Navigate to="/dashboard" replace />
            )
          }
        />

        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
