import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiLock, FiMail, FiUser } from "react-icons/fi";
import AlertMessage from "../components/ui/AlertMessage";
import { authService } from "../services/authService";
import { useAuth } from "../contexts/AuthContext";

function SignupPage() {
  const navigate = useNavigate();
  const { saveSession } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name || !form.email || !form.password) {
      setError("All fields are required");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setLoading(true);
      const response = await authService.signup({
        name: form.name,
        email: form.email,
        password: form.password
      });
      saveSession(response.data);
      navigate("/dashboard");
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell grid min-h-screen items-center pt-28 pb-16 lg:grid-cols-[1.1fr_0.9fr]">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="mx-auto w-full max-w-md">
        <div className="glass-panel rounded-3xl p-6 shadow-2xl shadow-black/30 sm:p-8">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-premium-gradient font-display text-xl font-black">
              TB
            </div>
            <h1 className="font-display text-3xl font-bold">Create Account</h1>
            <p className="mt-2 text-sm text-muted">Start booking events in minutes.</p>
          </div>

          <AlertMessage message={error} />

          <form onSubmit={handleSubmit} className="grid gap-4">
            <label>
              <span className="form-label">Name</span>
              <div className="relative">
                <FiUser className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                <input className="form-field pl-11" name="name" onChange={handleChange} required value={form.name} />
              </div>
            </label>
            <label>
              <span className="form-label">Email</span>
              <div className="relative">
                <FiMail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                <input className="form-field pl-11" name="email" onChange={handleChange} required type="email" value={form.email} />
              </div>
            </label>
            <label>
              <span className="form-label">Password</span>
              <div className="relative">
                <FiLock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                <input className="form-field pl-11" name="password" onChange={handleChange} required type="password" value={form.password} />
              </div>
            </label>
            <label>
              <span className="form-label">Confirm Password</span>
              <div className="relative">
                <FiLock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                <input className="form-field pl-11" name="confirmPassword" onChange={handleChange} required type="password" value={form.confirmPassword} />
              </div>
            </label>
            <button className="primary-button mt-2" disabled={loading} type="submit">
              {loading ? "Creating account..." : "Sign Up"}
            </button>
            <p className="text-center text-sm text-muted">
              Already registered?{" "}
              <Link className="font-bold text-accent hover:text-white" to="/login">
                Login here
              </Link>
            </p>
          </form>
        </div>
      </motion.div>

      <div className="hidden pl-12 lg:block">
        <p className="text-sm font-bold uppercase tracking-[0.28em] text-accent">Join TicketBox</p>
        <h2 className="mt-4 font-display text-6xl font-black leading-tight">Create, discover, and book faster.</h2>
        <p className="mt-6 max-w-lg text-lg leading-8 text-muted">
          Your account unlocks secure booking, receipts, notifications, and a personal ticket dashboard.
        </p>
      </div>
    </div>
  );
}

export default SignupPage;
