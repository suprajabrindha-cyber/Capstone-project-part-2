
import React, { useState } from "react";

function EditMedicine({ medicine, onUpdate, onCancel }) {
  const [medicineName, setMedicineName] = useState(
    medicine.medicineName
  );

  const [dosage, setDosage] = useState(medicine.dosage);
  const [date, setDate] = useState(medicine.date);
  const [time, setTime] = useState(medicine.time);
  const [notes, setNotes] = useState(medicine.notes || "");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!medicineName || !dosage || !date || !time) {
      alert("Please fill all required fields");
      return;
    }

    onUpdate(medicine._id, {
      medicineName,
      dosage,
      date,
      time,
      notes
    });
  };

  return (
    <div className="form-container">
      <h2>Edit Medicine</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={medicineName}
          onChange={(e) => setMedicineName(e.target.value)}
          placeholder="Medicine Name"
          required
        />

        <input
          type="text"
          value={dosage}
          onChange={(e) => setDosage(e.target.value)}
          placeholder="Dosage"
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
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notes"
        />

        <button type="submit">Update Medicine</button>

        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </form>
    </div>
  );
}

export default EditMedicine;
