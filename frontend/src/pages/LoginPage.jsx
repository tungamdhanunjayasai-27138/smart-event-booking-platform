import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiLock, FiMail } from "react-icons/fi";
import AlertMessage from "../components/ui/AlertMessage";
import { authService } from "../services/authService";
import { useAuth } from "../contexts/AuthContext";
import { fadeUp, staggerContainer } from "../animations/variants";

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { saveSession } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const redirectPath = location.state?.from?.pathname || "/dashboard";

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.email || !form.password) {
      setError("Email and password are required");
      return;
    }

    try {
      setLoading(true);
      const response = await authService.login(form);
      saveSession(response.data);
      navigate(redirectPath, { replace: true });
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell grid min-h-screen items-center pt-28 pb-16 lg:grid-cols-[0.9fr_1.1fr]">
      <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="hidden pr-12 lg:block">
        <motion.p variants={fadeUp} className="text-sm font-bold uppercase tracking-[0.28em] text-accent">
          Welcome back
        </motion.p>
        <motion.h1 variants={fadeUp} className="mt-4 font-display text-6xl font-black leading-tight">
          Your next booking is waiting.
        </motion.h1>
        <motion.p variants={fadeUp} className="mt-6 max-w-lg text-lg leading-8 text-muted">
          Sign in to manage tickets, download QR receipts, receive reminders, and keep every booking in one premium dashboard.
        </motion.p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="mx-auto w-full max-w-md">
        <div className="glass-panel rounded-3xl p-6 shadow-2xl shadow-black/30 sm:p-8">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-premium-gradient font-display text-xl font-black">
              TB
            </div>
            <h1 className="font-display text-3xl font-bold">Login</h1>
            <p className="mt-2 text-sm text-muted">Use your event booking account.</p>
          </div>

          <AlertMessage message={error} />

          <form onSubmit={handleSubmit} className="grid gap-4">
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
            <button className="primary-button mt-2" disabled={loading} type="submit">
              {loading ? "Signing in..." : "Login"}
            </button>
            <p className="text-center text-sm text-muted">
              New user?{" "}
              <Link className="font-bold text-accent hover:text-white" to="/signup">
                Create an account
              </Link>
            </p>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

export default LoginPage;
