import React, { useEffect, useState } from "react";
import { UserAPI, AppointmentAPI } from "../services/api";
import { useNavigate } from "react-router-dom";

const BookAppointment = () => {
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);

  const [formData, setFormData] = useState({
    doctorId: "",
    date: "",
    time: "",
    reason: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const data = await UserAPI.getDoctors();

        setDoctors(data.doctors || []);
      } catch (error) {
        console.error("Failed to fetch doctors:", error);
      }
    };

    fetchDoctors();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.doctorId ||
      !formData.date ||
      !formData.time
    ) {
      alert("Please select doctor, date and time");

      return;
    }

    try {
      setLoading(true);

      const data = await AppointmentAPI.book({
        doctorId: formData.doctorId,
        date: formData.date,
        time: formData.time,
        reason: formData.reason,
      });

      alert(
        data.message || "Appointment booked successfully"
      );

      navigate("/appointments");

    } catch (error) {
      alert(error.message || "Failed to book appointment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white shadow rounded-lg">

      <h1 className="text-2xl font-bold mb-6">
        Book Appointment
      </h1>

      <form onSubmit={handleSubmit} className="space-y-5">

        <div>
          <label className="block mb-2 font-medium">
            Select Doctor
          </label>

          <select
            name="doctorId"
            value={formData.doctorId}
            onChange={handleChange}
            className="w-full border p-3 rounded"
          >
            <option value="">
              Select Doctor
            </option>

            {doctors.map((doctor) => (
              <option
                key={doctor._id}
                value={doctor._id}
              >
                Dr. {doctor.name}
                {doctor.specialization
                  ? ` - ${doctor.specialization}`
                  : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Appointment Date
          </label>

          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            min={new Date().toISOString().split("T")[0]}
            className="w-full border p-3 rounded"
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Appointment Time
          </label>

          <input
            type="time"
            name="time"
            value={formData.time}
            onChange={handleChange}
            className="w-full border p-3 rounded"
          />
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Reason for Appointment
          </label>

          <textarea
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            placeholder="Enter reason for appointment"
            rows="4"
            className="w-full border p-3 rounded"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white p-3 rounded hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading
            ? "Booking..."
            : "Book Appointment"}
        </button>

      </form>
    </div>
  );
};

export default BookAppointment;