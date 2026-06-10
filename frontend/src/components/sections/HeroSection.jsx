import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiCalendar, FiMapPin, FiSearch, FiShield, FiZap } from "react-icons/fi";
import { fadeUp, staggerContainer } from "../../animations/variants";
import { heroSlides } from "../../utils/eventAssets";

function HeroSection({ totalEvents = 0, totalSeats = 0, onSearch }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, []);

  const metrics = useMemo(
    () => [
      { label: "Live events", value: `${totalEvents || 24}+` },
      { label: "Seats open", value: `${totalSeats || 1200}+` },
      { label: "Secure booking", value: "JWT" }
    ],
    [totalEvents, totalSeats]
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch?.(query);
  };

  return (
    <section className="relative min-h-screen overflow-hidden pt-20">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSlide}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="absolute inset-0"
        >
          <img src={heroSlides[activeSlide].image} alt={heroSlides[activeSlide].label} className="h-full w-full object-cover" />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 bg-midnight/70" />
      <div className="absolute inset-0 bg-gradient-to-b from-midnight/20 via-midnight/60 to-midnight" />
      <motion.div
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="absolute right-[8%] top-32 hidden h-40 w-40 rounded-full bg-accent/20 blur-3xl lg:block"
      />

      <div className="page-shell relative z-10 grid min-h-[calc(100vh-5rem)] items-center gap-12 py-20 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.div variants={staggerContainer} initial="hidden" animate="visible">
          <motion.div variants={fadeUp} className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-bold text-cyan-100 backdrop-blur-md">
            <FiZap className="text-accent" />
            Premium access to campus and city events
          </motion.div>
          <motion.h1 variants={fadeUp} className="font-display text-5xl font-black leading-tight tracking-tight text-white sm:text-6xl lg:text-7xl">
            Discover Extraordinary Events
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-6 max-w-2xl text-lg leading-8 text-slate-200">
            Book concerts, hackathons, workshops, tech conferences and festivals near you.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a className="primary-button" href="#events">
              Explore Events
            </a>
            <Link className="secondary-button" to="/calendar">
              View Calendar
            </Link>
          </motion.div>

          <motion.form
            variants={fadeUp}
            onSubmit={handleSubmit}
            className="glass-panel mt-10 grid gap-3 rounded-2xl p-3 shadow-2xl shadow-black/20 sm:grid-cols-[1fr_auto]"
          >
            <label className="flex items-center gap-3 rounded-xl bg-white/5 px-4 py-3">
              <FiSearch className="text-accent" />
              <input
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-muted"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search concerts, workshops, hackathons"
                value={query}
              />
            </label>
            <button className="primary-button" type="submit">
              Search
            </button>
          </motion.form>
        </motion.div>

        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid gap-5">
          <motion.div variants={fadeUp} className="glass-panel rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Tonight's highlight</p>
                <h2 className="mt-3 font-display text-3xl font-bold">Curated for explorers</h2>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/20 text-accent">
                <FiShield size={24} />
              </div>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {metrics.map((metric) => (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4" key={metric.label}>
                  <strong className="font-display text-2xl">{metric.value}</strong>
                  <span className="mt-1 block text-xs text-muted">{metric.label}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div variants={fadeUp} className="grid gap-4 sm:grid-cols-2">
            <div className="glass-panel rounded-2xl p-5">
              <FiCalendar className="mb-5 text-accent" size={24} />
              <h3 className="font-display text-xl font-bold">Instant confirmation</h3>
              <p className="mt-2 text-sm leading-6 text-muted">OTP-backed checkout, QR receipts, and protected booking history.</p>
            </div>
            <div className="glass-panel rounded-2xl p-5">
              <FiMapPin className="mb-5 text-accent" size={24} />
              <h3 className="font-display text-xl font-bold">Local discovery</h3>
              <p className="mt-2 text-sm leading-6 text-muted">Find high-signal events by category, venue, tags, and date.</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export default HeroSection;
