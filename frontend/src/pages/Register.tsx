
import axios from "axios";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Ticket, User, Mail, LockKeyhole } from "lucide-react";
import api from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/auth/register", form);
      navigate("/login");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Registration failed");
      } else {
        setError("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">
      <section className="register-card">
        <div className="register-icon">
          <Ticket size={28} />
        </div>

        <span className="register-eyebrow">JOIN THE EXPERIENCE</span>

        <h1>Create Account</h1>

        <p className="register-description">
          Sign up and start discovering exciting events.
        </p>

        {error && (
          <div className="register-error">
            {error}
          </div>
        )}

        <form className="register-form" onSubmit={handleSubmit}>
          <label htmlFor="name">Full Name</label>

          <div className="register-input-wrapper">
            <User size={18} />
            <input
              id="name"
              name="name"
              type="text"
              placeholder="Enter your full name"
              value={form.name}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </div>

          <label htmlFor="email">Email Address</label>

          <div className="register-input-wrapper">
            <Mail size={18} />
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <label htmlFor="password">Password</label>

          <div className="register-input-wrapper">
            <LockKeyhole size={18} />
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Create a password"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <p className="register-password-hint">
            Password must contain at least 8 characters.
          </p>

          <button type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <div className="register-login">
          Already have an account?
          <Link to="/login">Login</Link>
        </div>
      </section>
    </main>
  );
}

export default Register;
