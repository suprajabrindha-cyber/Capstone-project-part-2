
import React, { useState } from "react";

function AddMedicine({ onSave, onCancel }) {
  const [medicineName, setMedicineName] = useState("");
  const [dosage, setDosage] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!medicineName || !dosage || !date || !time) {
      alert("Please fill all required fields");
      return;
    }

    const medicine = {
      medicineName,
      dosage,
      date,
      time,
      notes,
      status: "Pending"
    };

    onSave(medicine);
  };

  return (
    <div className="form-container">
      <h2>Add Medicine</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Medicine Name"
          value={medicineName}
          onChange={(e) => setMedicineName(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Dosage (Example: 1 tablet)"
          value={dosage}
          onChange={(e) => setDosage(e.target.value)}
          required
        />

        <label>Medicine Date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />

        <label>Medicine Time</label>
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          required
        />

        <textarea
          placeholder="Notes (Optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <button type="submit">Save Medicine</button>

        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </form>
    </div>
  );
}

export default AddMedicine;
