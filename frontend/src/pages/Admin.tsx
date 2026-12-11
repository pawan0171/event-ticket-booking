
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import api from "../services/api";
import type { Event } from "../types/event";
import { useAuth } from "../context/AuthContext";
import { Link, Navigate } from "react-router-dom";

interface EventForm {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: string;
  availableSeats: string;
}

const emptyForm: EventForm = {
  eventCode: "",
  name: "",
  venue: "",
  category: "",
  dateTime: "",
  ticketPrice: "",
  availableSeats: ""
};

function Admin() {
  const { user } = useAuth();

  const [events, setEvents] = useState<Event[]>([]);
  const [form, setForm] = useState<EventForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [seatValues, setSeatValues] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchEvents = useCallback(async () => {
    try {
      const response = await api.get<{ events: Event[] }>("/events");
      setEvents(response.data.events);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Could not load events");
      } else {
        setError("Could not load events");
      }
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      void fetchEvents();
    }
  }, [user, fetchEvents]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/events" replace />;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    const payload = {
      ...form,
      ticketPrice: Number(form.ticketPrice),
      availableSeats: Number(form.availableSeats),
      dateTime: new Date(form.dateTime).toISOString()
    };

    try {
      if (editingId) {
        await api.put(`/events/${editingId}`, payload);
        setMessage("Event updated successfully!");
      } else {
        await api.post("/events", payload);
        setMessage("Event created successfully!");
      }

      setForm(emptyForm);
      setEditingId(null);
      await fetchEvents();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Could not save event");
      } else {
        setError("Could not save event");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (event: Event) => {
    setEditingId(event._id);
    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: new Date(event.dateTime).toISOString().slice(0, 16),
      ticketPrice: String(event.ticketPrice),
      availableSeats: String(event.availableSeats)
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (eventId: string) => {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    try {
      await api.delete(`/events/${eventId}`);
      setMessage("Event deleted successfully!");
      await fetchEvents();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Could not delete event");
      } else {
        setError("Could not delete event");
      }
    }
  };

  const handleAddSeats = async (eventId: string) => {
    const seats = Number(seatValues[eventId]);

    if (!Number.isInteger(seats) || seats < 1) {
      setError("Enter a positive whole number of seats.");
      return;
    }

    try {
      await api.post(`/events/${eventId}/add-seats`, { seats });
      setMessage("Seats added successfully!");
      setSeatValues((previous) => ({ ...previous, [eventId]: "" }));
      await fetchEvents();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Could not add seats");
      } else {
        setError("Could not add seats");
      }
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  return (
    <main className="admin-container">
      <header className="admin-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage your events and ticket availability.</p>
        </div>
        <Link to="/events">View Events</Link>
      </header>

      <section className="admin-form-card">
        <h2>{editingId ? "Edit Event" : "Create New Event"}</h2>

        {message && <p className="notice">{message}</p>}
        {error && <p className="error">{error}</p>}

        <form onSubmit={handleSubmit} className="admin-form">
          <label>
            Event Code
            <input
              name="eventCode"
              value={form.eventCode}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Event Name
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Venue
            <input
              name="venue"
              value={form.venue}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Category
            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Event Date and Time
            <input
              type="datetime-local"
              name="dateTime"
              value={form.dateTime}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Ticket Price (₹)
            <input
              type="number"
              name="ticketPrice"
              min="0"
              step="0.01"
              value={form.ticketPrice}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Available Seats
            <input
              type="number"
              name="availableSeats"
              min="0"
              step="1"
              value={form.availableSeats}
              onChange={handleChange}
              required
            />
          </label>

          <div className="admin-form-actions">
            <button type="submit" disabled={loading}>
              {loading
                ? "Saving..."
                : editingId
                  ? "Update Event"
                  : "Create Event"}
            </button>

            {editingId && (
              <button type="button" className="secondary-button" onClick={cancelEdit}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-events-section">
        <h2>Manage Events</h2>

        {events.length === 0 ? (
          <p>No events have been created yet.</p>
        ) : (
          <div className="admin-event-list">
            {events.map((event) => (
              <article className="admin-event-card" key={event._id}>
                <h3>{event.name}</h3>
                <p>Code: {event.eventCode}</p>
                <p>Venue: {event.venue}</p>
                <p>Available seats: {event.availableSeats}</p>

                <div className="admin-actions">
                  <button type="button" onClick={() => handleEdit(event)}>
                    Edit
                  </button>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => void handleDelete(event._id)}
                  >
                    Delete
                  </button>
                </div>

                <div className="add-seats">
                  <input
                    type="number"
                    min="1"
                    step="1"
                    placeholder="Number of seats"
                    value={seatValues[event._id] || ""}
                    onChange={(e) =>
                      setSeatValues((previous) => ({
                        ...previous,
                        [event._id]: e.target.value
                      }))
                    }
                  />

                  <button
                    type="button"
                    onClick={() => void handleAddSeats(event._id)}
                  >
                    Add Seats
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Admin;
