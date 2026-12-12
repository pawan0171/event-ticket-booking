
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  NavLink
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Events from "./pages/Events";
import MyBookings from "./pages/MyBookings";
import Admin from "./pages/Admin";

function Navbar() {
  const { user, logout } = useAuth();

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link ${isActive ? "active" : ""}`;

  return (
    <header className="site-header">
      <nav className="navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">E</span>
          <span>Event<span className="brand-highlight">Hub</span></span>
        </Link>

        <div className="nav-links">
          <NavLink to="/" end className={navClass}>Home</NavLink>
          <NavLink to="/events" className={navClass}>Explore Events</NavLink>

          {user && (
            <NavLink to="/bookings" className={navClass}>
              My Bookings
            </NavLink>
          )}

          {user?.role === "admin" && (
            <NavLink to="/admin" className={navClass}>
              Admin
            </NavLink>
          )}
        </div>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="nav-user">Hi, {user.name}</span>
              <button className="nav-button secondary-button" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="login-link">Login</Link>
              <Link to="/register" className="nav-button">Get Started</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-content">
        <div>
          <Link to="/" className="brand footer-brand">
            <span className="brand-icon">E</span>
            <span>Event<span className="brand-highlight">Hub</span></span>
          </Link>
          <p>Discover events. Make memories.</p>
        </div>

        <div className="footer-links">
          <Link to="/events">Explore Events</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} EventHub. All rights reserved.
      </div>
    </footer>
  );
}

function Home() {
  const { user } = useAuth();

  return (
    <main className="home-container">
      <span className="hero-label">YOUR NEXT EXPERIENCE STARTS HERE</span>
      <h1>Discover Events.<br />Create Memories.</h1>
      <p>
        Find exciting events, book your tickets, and make every moment count.
      </p>

      <div className="hero-actions">
        <Link to="/events" className="nav-button">Explore Events</Link>
        {!user && <Link to="/register" className="hero-secondary">Create Account</Link>}
        {user && <Link to="/bookings" className="hero-secondary">My Bookings</Link>}
      </div>

      <div className="hero-features">
        <div><strong>01</strong><span>Discover events</span></div>
        <div><strong>02</strong><span>Book your tickets</span></div>
        <div><strong>03</strong><span>Enjoy the experience</span></div>
      </div>
    </main>
  );
}

function AdminRoute() {
  const { user, token } = useAuth();

  if (!token || !user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/" replace />;

  return <Admin />;
}

function AppLayout() {
  return (
    <>
      <Navbar />
      <div className="page-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<Events />} />
          <Route path="/bookings" element={<MyBookings />} />
          <Route path="/admin" element={<AdminRoute />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <Footer />
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
