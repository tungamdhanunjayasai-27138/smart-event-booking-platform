import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import AlertMessage from "../components/ui/AlertMessage";
import EmptyState from "../components/ui/EmptyState";
import { EventCardSkeleton } from "../components/ui/Skeleton";
import EventCard from "../components/cards/EventCard";
import EventFiltersPanel from "../components/sections/EventFiltersPanel";
import HeroSection from "../components/sections/HeroSection";
import FeaturedEventsSection from "../components/sections/FeaturedEventsSection";
import CategorySection from "../components/sections/CategorySection";
import StatsSection from "../components/sections/StatsSection";
import SectionHeader from "../components/ui/SectionHeader";
import TagFilter from "../components/TagFilter";
import { eventService } from "../services/eventService";
import { notificationService } from "../services/notificationService";
import { useAuth } from "../contexts/AuthContext";
import { fadeUp, staggerContainer, viewportOnce } from "../animations/variants";

const initialFilters = {
  search: "",
  venue: "",
  category: "",
  dateFrom: "",
  dateTo: "",
  sortBy: "date",
  order: "asc"
};

function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const [filters, setFilters] = useState(initialFilters);
  const [selectedTags, setSelectedTags] = useState([]);
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      notificationService.initializeSocket(user.id);
    }
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    fetchEvents();
  }, [page, filters]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await eventService.getEvents({
        ...filters,
        page,
        limit: 9
      });

      setEvents(response.data);
      setPagination(response.pagination);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  const onFilterChange = (event) => {
    const { name, value } = event.target;
    setPage(1);
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const resetFilters = () => {
    setPage(1);
    setFilters(initialFilters);
    setSelectedTags([]);
  };

  const applyHeroSearch = (search) => {
    setPage(1);
    setFilters((current) => ({ ...current, search }));
    document.getElementById("events")?.scrollIntoView({ behavior: "smooth" });
  };

  const applyCategory = (category) => {
    setPage(1);
    setFilters((current) => ({ ...current, category }));
    document.getElementById("events")?.scrollIntoView({ behavior: "smooth" });
  };

  const filteredByTags = useMemo(() => {
    if (!selectedTags.length) return events;
    return events.filter((event) => event.tags?.some((tag) => selectedTags.includes(tag.id)));
  }, [events, selectedTags]);

  const featuredEvents = useMemo(() => events.slice(0, 6), [events]);
  const totalVisibleSeats = useMemo(
    () => events.reduce((sum, event) => sum + Number(event.seats || 0), 0),
    [events]
  );

  return (
    <div>
      <HeroSection
        onSearch={applyHeroSearch}
        totalEvents={pagination.total || events.length}
        totalSeats={totalVisibleSeats}
      />

      <FeaturedEventsSection events={featuredEvents} />
      <CategorySection onSelectCategory={applyCategory} />
      <StatsSection />

      <section className="page-shell py-20" id="events">
        <SectionHeader
          eyebrow="Upcoming events"
          title="Book the next thing worth showing up for"
          description="Search, filter, and reserve seats from the live event catalog."
        />

        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce} className="mb-5">
          <EventFiltersPanel filters={filters} onChange={onFilterChange} onReset={resetFilters} />
        </motion.div>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mb-8 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-muted">Filter by tags</p>
            {!!selectedTags.length && (
              <button className="text-sm font-bold text-accent hover:text-white" onClick={() => setSelectedTags([])} type="button">
                Clear tags
              </button>
            )}
          </div>
          <TagFilter onTagsChange={setSelectedTags} selectedTags={selectedTags} />
        </motion.div>

        <AlertMessage message={error} />

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <EventCardSkeleton key={index} />
            ))}
          </div>
        ) : !filteredByTags.length ? (
          <EmptyState
            title="No events found"
            message="Try a different category, date, venue, or tag combination."
          />
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="grid gap-6 md:grid-cols-2 xl:grid-cols-3"
          >
            {filteredByTags.map((event, index) => (
              <EventCard event={event} index={index} key={event.id} />
            ))}
          </motion.div>
        )}

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            className="secondary-button"
            disabled={pagination.page <= 1}
            onClick={() => setPage((current) => current - 1)}
            type="button"
          >
            <FiChevronLeft />
            Previous
          </button>
          <span className="rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-bold text-slate-200">
            Page {pagination.page || page} of {pagination.totalPages || 1}
          </span>
          <button
            className="secondary-button"
            disabled={pagination.page >= (pagination.totalPages || 1)}
            onClick={() => setPage((current) => current + 1)}
            type="button"
          >
            Next
            <FiChevronRight />
          </button>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
