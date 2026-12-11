
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Events from "./pages/Events";
import MyBookings from "./pages/MyBookings";
import Admin from "./pages/Admin";

function Home() {
  const { user, logout } = useAuth();

  return (
    <main className="home-container">
      <h1>Event Ticket Booking System</h1>

      {user ? (
        <>
          <p>Welcome, {user.name}!</p>
          <p>Your role: {user.role}</p>
          <button onClick={logout}>Logout</button>
          <p><a href="/events">Browse Events</a></p>
          <p><a href="/bookings">My Bookings</a></p>
          {user.role === "admin" && <p><a href="/admin">Admin Dashboard</a></p>}
        </>
      ) : (
        <>
          <p>Find and book your favourite events.</p>
          <p>
            <a href="/login">Login</a> |{" "}
            <a href="/register">Register</a>
          </p>
          <a href="/events">Browse Events</a>
        </>
      )}
    </main>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<Events />} />
          <Route path="/bookings" element={<MyBookings />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
