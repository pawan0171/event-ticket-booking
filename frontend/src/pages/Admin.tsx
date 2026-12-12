
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  CalendarDays,
  MapPin,
  Ticket,
  Plus,
  Pencil,
  Trash2,
  Users,
  X,
  LayoutDashboard
} from "lucide-react";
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
      setError("");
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
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");
    setError("");

    const parsedDate = new Date(form.dateTime);

    if (!form.dateTime || Number.isNaN(parsedDate.getTime())) {
      setError("Please enter a valid event date and time.");
      return;
    }

    const payload = {
      ...form,
      ticketPrice: Number(form.ticketPrice),
      availableSeats: Number(form.availableSeats),
      dateTime: parsedDate.toISOString()
    };

    setLoading(true);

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
    setMessage("");
    setError("");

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

    setMessage("");
    setError("");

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

    setMessage("");
    setError("");

    if (!Number.isInteger(seats) || seats < 1) {
      setError("Enter a positive whole number of seats.");
      return;
    }

    try {
      await api.post(`/events/${eventId}/add-seats`, { seats });
      setMessage("Seats added successfully!");
      setSeatValues((previous) => ({
        ...previous,
        [eventId]: ""
      }));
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
    setMessage("");
    setError("");
  };

  const totalSeats = events.reduce(
    (total, event) => total + event.availableSeats,
    0
  );

  return (
    <main className="admin-dashboard">

      <section className="admin-welcome">
        <div>
          <span className="admin-eyebrow">
            <LayoutDashboard size={15} /> ADMINISTRATION
          </span>
          <h1>Admin Dashboard</h1>
          <p>Manage your events, monitor ticket availability, and keep everything organised.</p>
        </div>

        <Link to="/events" className="admin-view-link">
          Explore Events →
        </Link>
      </section>

      <section className="admin-stats">
        <article className="admin-stat-card">
          <div className="stat-icon"><CalendarDays /></div>
          <div>
            <span>Total Events</span>
            <strong>{events.length}</strong>
          </div>
        </article>

        <article className="admin-stat-card">
          <div className="stat-icon"><Ticket /></div>
          <div>
            <span>Available Tickets</span>
            <strong>{totalSeats.toLocaleString("en-IN")}</strong>
          </div>
        </article>

        <article className="admin-stat-card">
          <div className="stat-icon"><Users /></div>
          <div>
            <span>Event Categories</span>
            <strong>{new Set(events.map((event) => event.category)).size}</strong>
          </div>
        </article>
      </section>

      {(message || error) && (
        <div className={error ? "admin-alert error-alert" : "admin-alert success-alert"}>
          <span>{error || message}</span>
          <button
            type="button"
            onClick={() => {
              setMessage("");
              setError("");
            }}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      <section className="admin-form-card">
        <div className="admin-section-heading">
          <div className="admin-heading-icon"><Plus size={20} /></div>
          <div>
            <h2>{editingId ? "Edit Event" : "Create New Event"}</h2>
            <p>{editingId ? "Update the event information below." : "Fill in the details to publish a new event."}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="admin-form">
          <label>
            Event Code
            <input
              name="eventCode"
              placeholder="e.g. EVT001"
              value={form.eventCode}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Event Name
            <input
              name="name"
              placeholder="Enter event name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Venue
            <input
              name="venue"
              placeholder="Enter venue"
              value={form.venue}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Category
            <input
              name="category"
              placeholder="e.g. Music, Sports"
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
              placeholder="0"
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
              placeholder="e.g. 100"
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
              <button
                type="button"
                className="admin-cancel-edit"
                onClick={cancelEdit}
              >
                <X size={16} /> Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-events-section">
        <div className="admin-section-heading manage-heading">
          <div>
            <span className="admin-eyebrow">YOUR COLLECTION</span>
            <h2>Manage Events</h2>
            <p>Update event details and manage ticket availability.</p>
          </div>
          <span className="admin-event-count">{events.length} events</span>
        </div>

        {events.length === 0 ? (
          <div className="admin-empty">
            <CalendarDays size={35} />
            <h3>No events yet</h3>
            <p>Create your first event using the form above.</p>
          </div>
        ) : (
          <div className="admin-event-grid">
            {events.map((event) => (
              <article className="admin-event-card" key={event._id}>
                <div className="admin-event-card-top">
                  <span className="event-category">{event.category}</span>
                  <span className="admin-event-code">{event.eventCode}</span>
                </div>

                <h3>{event.name}</h3>

                <div className="admin-event-details">
                  <p>
                    <MapPin size={16} />
                    {event.venue}
                  </p>
                  <p>
                    <CalendarDays size={16} />
                    {new Date(event.dateTime).toLocaleString()}
                  </p>
                </div>

                <div className="admin-event-summary">
                  <div>
                    <span>Ticket price</span>
                    <strong>₹{event.ticketPrice.toLocaleString("en-IN")}</strong>
                  </div>
                  <div>
                    <span>Available seats</span>
                    <strong>{event.availableSeats}</strong>
                  </div>
                </div>

                <div className="admin-event-actions">
                  <button
                    type="button"
                    onClick={() => handleEdit(event)}
                  >
                    <Pencil size={15} /> Edit
                  </button>

                  <button
                    type="button"
                    className="admin-delete-button"
                    onClick={() => void handleDelete(event._id)}
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                </div>

                <div className="admin-add-seats">
                  <label htmlFor={`seats-${event._id}`}>Add more tickets</label>
                  <div>
                    <input
                      id={`seats-${event._id}`}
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
                      <Plus size={16} /> Add Seats
                    </button>
                  </div>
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
