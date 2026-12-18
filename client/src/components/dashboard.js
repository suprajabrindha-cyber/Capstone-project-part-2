
import React from "react";

function Dashboard({
  medicines,
  onAdd,
  onEdit,
  onDelete,
  onTaken
}) {
  const today = new Date().toLocaleDateString("en-CA", {
  timeZone: "GMT"
});

const todayMedicines = medicines
  .filter((medicine) => {
    const medicineDate = new Date(medicine.date).toLocaleDateString(
      "en-CA",
      { timeZone: "GMT" }
    );

    return medicineDate === today;
  })
  .sort((a, b) => a.time.localeCompare(b.time));

console.log("Today's medicines:", todayMedicines);
  const getReminderStatus = (medicine) => {
    if (medicine.status === "Taken") {
      return "Taken";
    }

    const now = new Date();
    const medicineTime = new Date(
      `${medicine.date}T${medicine.time}`
    );

    if (medicineTime <= now) {
      return "Due Now";
    }

    return "Upcoming";
  };

  return (
    <div className="dashboard">
      <h2>Medicine Dashboard</h2>

      <button onClick={onAdd}>Add Medicine</button>

      <h3>Today's Medicines</h3>

      {todayMedicines.length === 0 ? (
        <p>No medicines added for today.</p>
      ) : (
        todayMedicines.map((medicine) => {
          const reminder = getReminderStatus(medicine);

          return (
            <div className="medicine-card" key={medicine._id}>
              <h3>{medicine.medicineName}</h3>

              <p>Dosage: {medicine.dosage}</p>
              <p>Time: {medicine.time}</p>
              <p>Notes: {medicine.notes}</p>

              <p>
                Status: <strong>{reminder}</strong>
              </p>

              {reminder !== "Taken" && (
                <button onClick={() => onTaken(medicine._id)}>
                  Mark as Taken
                </button>
              )}

              <button onClick={() => onEdit(medicine)}>
                Edit
              </button>

              <button onClick={() => onDelete(medicine._id)}>
                Delete
              </button>
            </div>
          );
        })
      )}
    </div>
  );
}

export default Dashboard;
