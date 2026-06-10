import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FiCalendar, FiGrid, FiLogOut, FiMenu, FiShield, FiUser, FiX } from "react-icons/fi";
import { useAuth } from "../../contexts/AuthContext";
import { getInitials } from "../../utils/formatters";
import NotificationCenter from "./NotificationCenter";

const navItems = [
  { label: "Events", to: "/", icon: FiGrid },
  { label: "Calendar", to: "/calendar", icon: FiCalendar }
];

function AppNavbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setMenuOpen(false);
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `group inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
      isActive ? "bg-white/12 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
    }`;

  const authenticatedItems = [
    { label: "Dashboard", to: "/dashboard", icon: FiUser },
    ...(user?.role === "admin" ? [{ label: "Admin", to: "/admin/events", icon: FiShield }] : [])
  ];

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled || menuOpen ? "border-b border-white/10 bg-midnight/90 shadow-2xl shadow-black/20 backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <nav className="page-shell flex h-20 items-center justify-between">
        <Link className="flex items-center gap-3" to="/" onClick={() => setMenuOpen(false)}>
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-premium-gradient font-display text-lg font-black shadow-glow">
            TB
          </span>
          <span>
            <span className="block font-display text-lg font-bold tracking-tight">TicketBox</span>
            <span className="block text-[11px] font-bold uppercase tracking-[0.22em] text-muted">Tech Events</span>
          </span>
        </Link>

        <div className="hidden items-center gap-2 lg:flex">
          {[...navItems, ...(isAuthenticated ? authenticatedItems : [])].map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.to}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <NavLink className={linkClass} to={item.to}>
                  <Icon className="text-accent" />
                  {item.label}
                </NavLink>
              </motion.div>
            );
          })}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated && <NotificationCenter />}

          {!isAuthenticated ? (
            <>
              <NavLink className="secondary-button px-4 py-2" to="/login">
                Login
              </NavLink>
              <NavLink className="primary-button px-4 py-2" to="/signup">
                Register
              </NavLink>
            </>
          ) : (
            <div className="relative">
              <button
                className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 p-1 pr-4 transition hover:bg-white/10"
                onClick={() => setProfileOpen((current) => !current)}
                type="button"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-premium-gradient text-sm font-bold">
                  {getInitials(user?.name)}
                </span>
                <span className="text-left text-sm">
                  <span className="block font-bold">{user?.name}</span>
                  <span className="block text-xs capitalize text-muted">{user?.role || "member"}</span>
                </span>
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.98 }}
                    className="absolute right-0 mt-3 w-64 overflow-hidden rounded-2xl border border-white/10 bg-surface/95 p-2 shadow-2xl shadow-black/40 backdrop-blur-xl"
                  >
                    <div className="border-b border-white/10 px-3 py-3">
                      <p className="font-bold">{user?.name}</p>
                      <p className="truncate text-sm text-muted">{user?.email}</p>
                    </div>
                    <Link className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-200 hover:bg-white/10" to="/dashboard">
                      <FiUser />
                      My bookings
                    </Link>
                    <button
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-red-200 hover:bg-red-500/10"
                      onClick={handleLogout}
                      type="button"
                    >
                      <FiLogOut />
                      Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        <button className="icon-button lg:hidden" onClick={() => setMenuOpen((current) => !current)} type="button">
          {menuOpen ? <FiX /> : <FiMenu />}
        </button>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-white/10 bg-midnight/95 backdrop-blur-xl lg:hidden"
          >
            <div className="page-shell grid gap-2 py-4">
              {[...navItems, ...(isAuthenticated ? authenticatedItems : [])].map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink key={item.to} className={linkClass} onClick={() => setMenuOpen(false)} to={item.to}>
                    <Icon className="text-accent" />
                    {item.label}
                  </NavLink>
                );
              })}

              <div className="mt-3 grid gap-2 border-t border-white/10 pt-4">
                {!isAuthenticated ? (
                  <>
                    <NavLink className="secondary-button" onClick={() => setMenuOpen(false)} to="/login">
                      Login
                    </NavLink>
                    <NavLink className="primary-button" onClick={() => setMenuOpen(false)} to="/signup">
                      Register
                    </NavLink>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-premium-gradient text-sm font-bold">
                        {getInitials(user?.name)}
                      </span>
                      <div>
                        <p className="font-bold">{user?.name}</p>
                        <p className="text-sm text-muted">{user?.email}</p>
                      </div>
                    </div>
                    <button className="secondary-button justify-start text-red-100" onClick={handleLogout} type="button">
                      <FiLogOut />
                      Logout
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

export default AppNavbar;
