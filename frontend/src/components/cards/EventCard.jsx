import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiCalendar, FiMapPin, FiUsers } from "react-icons/fi";
import Badge from "../ui/Badge";
import { fadeUp, viewportOnce } from "../../animations/variants";
import { formatDateTime, formatPrice, getSeatStatus, truncateText } from "../../utils/formatters";
import { getEventImage } from "../../utils/eventAssets";

function EventTags({ tags = [] }) {
  if (!tags?.length) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {tags.slice(0, 3).map((tag) => (
        <span
          key={tag.id}
          className="rounded-full border border-white/10 px-2.5 py-1 text-xs font-semibold text-slate-200"
          style={{ backgroundColor: `${tag.color}24` }}
        >
          {tag.name}
        </span>
      ))}
    </div>
  );
}

function EventCard({ event, index = 0, featured = false }) {
  const seatStatus = getSeatStatus(event.seats);

  return (
    <motion.article
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      whileHover={{ y: -8 }}
      className="group h-full overflow-hidden rounded-2xl border border-white/10 bg-card/80 shadow-2xl shadow-black/20 transition duration-300 hover:border-accent/40 hover:shadow-glow"
    >
      <Link className="block h-full text-white no-underline" to={`/events/${event.id}`}>
        <div className="relative h-60 overflow-hidden">
          <img
            src={getEventImage(event, index)}
            alt={event.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
            loading="lazy"
            sizes={featured ? "(min-width: 1024px) 480px, 90vw" : "(min-width: 1024px) 33vw, 90vw"}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/20 to-transparent" />
          <div className="absolute left-4 top-4 flex flex-wrap gap-2">
            <Badge tone="accent">{event.category || "Event"}</Badge>
            <Badge tone={seatStatus.tone}>{seatStatus.label}</Badge>
          </div>
          <div className="absolute bottom-4 left-4 rounded-full border border-white/10 bg-black/35 px-4 py-2 text-sm font-bold backdrop-blur-md">
            {formatPrice(event)}
          </div>
        </div>

        <div className="flex min-h-[18rem] flex-col p-5">
          <h3 className="font-display text-xl font-bold leading-tight text-white transition group-hover:text-accent">
            {event.title}
          </h3>
          <EventTags tags={event.tags} />
          <p className="mt-3 flex-1 text-sm leading-6 text-muted">{truncateText(event.description, featured ? 160 : 120)}</p>

          <div className="mt-5 grid gap-3 text-sm text-slate-300">
            <div className="flex items-center gap-3">
              <FiCalendar className="text-accent" />
              <span>{formatDateTime(event.date)}</span>
            </div>
            <div className="flex items-center gap-3">
              <FiMapPin className="text-accent" />
              <span>{event.venue || "Venue TBA"}</span>
            </div>
            <div className="flex items-center gap-3">
              <FiUsers className="text-accent" />
              <span>{event.seats} seats available</span>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-muted">View details</span>
            <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold transition group-hover:bg-accent group-hover:text-midnight">
              Book Now
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

export default EventCard;
