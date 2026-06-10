import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { FiCalendar, FiClock, FiMapPin, FiShield, FiTag, FiUsers } from "react-icons/fi";
import AlertMessage from "../components/ui/AlertMessage";
import Badge from "../components/ui/Badge";
import EmptyState from "../components/ui/EmptyState";
import Loader from "../components/ui/Loader";
import SectionHeader from "../components/ui/SectionHeader";
import EventCard from "../components/cards/EventCard";
import { eventService } from "../services/eventService";
import { fadeUp, slideLeft, slideRight, staggerContainer, viewportOnce } from "../animations/variants";
import { formatDate, formatDateTime, formatPrice, formatTime, getSeatStatus } from "../utils/formatters";
import { getEventImage } from "../utils/eventAssets";

function EventDetailsPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [relatedEvents, setRelatedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadEventDetails();
  }, [id]);

  const loadEventDetails = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await eventService.getEvent(id);
      setEvent(response.data);

      const related = await eventService.getEvents({ page: 1, limit: 4, sortBy: "date", order: "asc" });
      setRelatedEvents((related.data || []).filter((item) => item.id !== Number(id)).slice(0, 3));
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load event details");
    } finally {
      setLoading(false);
    }
  };

  const seatStatus = useMemo(() => getSeatStatus(event?.seats), [event?.seats]);

  if (loading) return <Loader message="Loading event details..." />;
  if (error) {
    return (
      <div className="page-shell pt-32">
        <AlertMessage message={error} />
      </div>
    );
  }
  if (!event) {
    return (
      <div className="page-shell pt-32">
        <EmptyState title="Event not found" message="The event may have been removed or is no longer available." actionLabel="Back to events" actionTo="/" />
      </div>
    );
  }

  return (
    <div className="pt-20">
      <section className="relative min-h-[70vh] overflow-hidden">
        <img src={getEventImage(event)} alt={event.title} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-midnight/75" />
        <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/55 to-transparent" />

        <div className="page-shell relative z-10 grid min-h-[70vh] items-end py-16">
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="max-w-4xl">
            <motion.div variants={fadeUp} className="mb-5 flex flex-wrap gap-3">
              <Badge tone="accent">{event.category || "Event"}</Badge>
              <Badge tone={seatStatus.tone}>{seatStatus.label}</Badge>
            </motion.div>
            <motion.h1 variants={fadeUp} className="font-display text-4xl font-black leading-tight md:text-6xl">
              {event.title}
            </motion.h1>
            <motion.p variants={fadeUp} className="mt-5 max-w-3xl text-lg leading-8 text-slate-200">
              {event.description}
            </motion.p>
            <motion.div variants={fadeUp} className="mt-8 grid gap-3 sm:grid-cols-3">
              <div className="glass-panel rounded-2xl p-4">
                <FiCalendar className="mb-3 text-accent" />
                <p className="text-sm text-muted">Date</p>
                <strong>{formatDate(event.date)}</strong>
              </div>
              <div className="glass-panel rounded-2xl p-4">
                <FiClock className="mb-3 text-accent" />
                <p className="text-sm text-muted">Time</p>
                <strong>{formatTime(event.date)}</strong>
              </div>
              <div className="glass-panel rounded-2xl p-4">
                <FiMapPin className="mb-3 text-accent" />
                <p className="text-sm text-muted">Venue</p>
                <strong>{event.venue}</strong>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="page-shell grid gap-8 py-20 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <motion.div variants={slideRight} initial="hidden" whileInView="visible" viewport={viewportOnce} className="grid gap-8">
          <div className="premium-card p-6 md:p-8">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.22em] text-accent">Event information</p>
            <h2 className="font-display text-3xl font-bold">What to expect</h2>
            <p className="mt-4 text-base leading-8 text-muted">{event.description}</p>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                { label: "Available seats", value: event.seats, icon: FiUsers },
                { label: "Ticket price", value: formatPrice(event), icon: FiTag },
                { label: "Verified checkout", value: "OTP secured", icon: FiShield }
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4" key={item.label}>
                    <Icon className="mb-4 text-accent" />
                    <p className="text-sm text-muted">{item.label}</p>
                    <strong className="mt-1 block text-lg">{item.value}</strong>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            <div className="premium-card p-6">
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.22em] text-accent">Schedule timeline</p>
              <div className="space-y-5">
                {[
                  ["Check-in opens", "Arrive early and collect your QR ticket scan."],
                  ["Main session", "The core event experience begins."],
                  ["Networking", "Meet organizers, peers, and speakers."]
                ].map(([title, copy], index) => (
                  <div className="relative border-l border-white/10 pl-5" key={title}>
                    <span className="absolute -left-2 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent" />
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
                      Step {index + 1}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-bold">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted">{copy}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="premium-card p-6">
              <p className="mb-3 text-sm font-bold uppercase tracking-[0.22em] text-accent">Organizer</p>
              <h3 className="font-display text-2xl font-bold">Department Events Team</h3>
              <p className="mt-3 text-sm leading-7 text-muted">
                Curated by campus organizers with secure seat management, booking confirmations, and QR-ready receipts.
              </p>
              <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-sm text-muted">Location</p>
                <strong className="mt-1 block">{event.venue}</strong>
                <p className="mt-2 text-sm text-muted">Full venue directions are shared after booking confirmation.</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.aside variants={slideLeft} initial="hidden" whileInView="visible" viewport={viewportOnce}>
          <div className="sticky top-28 rounded-3xl border border-white/10 bg-surface/90 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <div className="mb-5 overflow-hidden rounded-2xl">
              <img src={getEventImage(event, 1)} alt={event.title} className="h-48 w-full object-cover" loading="lazy" />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-muted">Ticket</p>
                <strong className="font-display text-3xl">{formatPrice(event)}</strong>
              </div>
              <Badge tone={seatStatus.tone}>{event.seats} seats</Badge>
            </div>
            <div className="my-6 grid gap-3 text-sm text-slate-300">
              <div className="flex items-center gap-3">
                <FiCalendar className="text-accent" />
                {formatDateTime(event.date)}
              </div>
              <div className="flex items-center gap-3">
                <FiMapPin className="text-accent" />
                {event.venue}
              </div>
            </div>
            <Link className={`primary-button w-full ${event.seats <= 0 ? "pointer-events-none opacity-50" : ""}`} to={`/events/${event.id}/book`}>
              {event.seats <= 0 ? "Sold Out" : "Book Tickets"}
            </Link>
            <Link className="secondary-button mt-3 w-full" to="/">
              Back to Events
            </Link>
          </div>
        </motion.aside>
      </section>

      {!!relatedEvents.length && (
        <section className="page-shell pb-20">
          <SectionHeader
            eyebrow="Related events"
            title="Keep exploring"
            description="More live opportunities from the same booking catalog."
          />
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {relatedEvents.map((item, index) => (
              <EventCard event={item} index={index} key={item.id} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default EventDetailsPage;
