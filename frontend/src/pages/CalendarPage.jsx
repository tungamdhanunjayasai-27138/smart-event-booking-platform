import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowLeft, FiCalendar, FiMapPin } from "react-icons/fi";
import AlertMessage from "../components/ui/AlertMessage";
import Badge from "../components/ui/Badge";
import EmptyState from "../components/ui/EmptyState";
import Loader from "../components/ui/Loader";
import { eventService } from "../services/eventService";
import { fadeUp, staggerContainer, viewportOnce } from "../animations/variants";
import { formatTime, monthKey } from "../utils/formatters";

function CalendarPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadEvents() {
      try {
        setLoading(true);
        setError("");
        const response = await eventService.getEvents({ page: 1, limit: 50, sortBy: "date", order: "asc" });
        setEvents(response.data);
      } catch (apiError) {
        setError(apiError.response?.data?.message || "Failed to load calendar");
      } finally {
        setLoading(false);
      }
    }

    loadEvents();
  }, []);

  const groupedEvents = useMemo(() => {
    return events.reduce((groups, event) => {
      const key = monthKey(event.date);
      return {
        ...groups,
        [key]: [...(groups[key] || []), event]
      };
    }, {});
  }, [events]);

  if (loading) return <Loader message="Loading calendar..." />;

  return (
    <div className="page-shell pt-32 pb-20">
      <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.28em] text-accent">Calendar</p>
          <h1 className="mt-3 font-display text-4xl font-black md:text-6xl">Plan your next event run</h1>
          <p className="mt-4 max-w-2xl text-muted">A chronological view of upcoming events from the live catalog.</p>
        </div>
        <Link className="secondary-button" to="/">
          <FiArrowLeft />
          Back to Events
        </Link>
      </div>

      <AlertMessage message={error} />

      {!events.length ? (
        <EmptyState title="No events scheduled" message="Check again soon for upcoming sessions." actionLabel="Browse events" actionTo="/" />
      ) : (
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="grid gap-6">
          {Object.entries(groupedEvents).map(([month, monthEvents]) => (
            <motion.section variants={fadeUp} className="premium-card p-5 md:p-6" key={month}>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                  <FiCalendar />
                </div>
                <h2 className="font-display text-2xl font-bold">{month}</h2>
              </div>
              <div className="grid gap-3">
                {monthEvents.map((event) => (
                  <Link
                    className="grid gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-white transition hover:border-accent/40 hover:bg-white/[0.06] md:grid-cols-[5rem_minmax(0,1fr)_auto]"
                    key={event.id}
                    to={`/events/${event.id}`}
                  >
                    <div className="rounded-2xl bg-premium-gradient p-3 text-center">
                      <span className="block text-2xl font-black">{new Date(event.date).getDate().toString().padStart(2, "0")}</span>
                      <span className="text-xs font-bold uppercase tracking-[0.16em]">{formatTime(event.date)}</span>
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold">{event.title}</h3>
                      <p className="mt-2 flex items-center gap-2 text-sm text-muted">
                        <FiMapPin />
                        {event.venue}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 md:justify-end">
                      <Badge tone="accent">{event.category || "Event"}</Badge>
                      <Badge tone="success">{event.seats} seats</Badge>
                    </div>
                  </Link>
                ))}
              </div>
            </motion.section>
          ))}
        </motion.div>
      )}
    </div>
  );
}

export default CalendarPage;
