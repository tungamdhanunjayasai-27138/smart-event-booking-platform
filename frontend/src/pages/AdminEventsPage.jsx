import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FiBarChart2, FiCalendar, FiDownload, FiEdit3, FiPlus, FiSave, FiTrash2, FiUsers } from "react-icons/fi";
import AlertMessage from "../components/ui/AlertMessage";
import Badge from "../components/ui/Badge";
import Loader from "../components/ui/Loader";
import { bookingService } from "../services/bookingService";
import { eventService } from "../services/eventService";
import { useToast } from "../contexts/ToastContext";
import { formatDateTime } from "../utils/formatters";

const initialFormState = {
  title: "",
  description: "",
  category: "Seminar",
  date: "",
  venue: "",
  seats: 0,
  imageUrl: ""
};

const categories = ["Technical Fest", "Workshop", "Seminar", "Colloquium", "Hackathon", "Demo Day", "Talk", "Expo"];

function AdminEventsPage() {
  const { showToast } = useToast();
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [form, setForm] = useState(initialFormState);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const response = await eventService.getEvents({ page: 1, limit: 100, sortBy: "date", order: "asc" });
      setEvents(response.data);

      try {
        const bookingResponse = await bookingService.allBookings({ page: 1, limit: 8 });
        setBookings(bookingResponse.data || []);
      } catch (bookingError) {
        setBookings([]);
      }
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load admin events");
    } finally {
      setLoading(false);
    }
  };

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const startEdit = (event) => {
    clearMessages();
    setSelectedEventId(event.id);
    setForm({
      title: event.title,
      description: event.description,
      category: event.category || "Seminar",
      date: event.date ? new Date(event.date).toISOString().slice(0, 16) : "",
      venue: event.venue,
      seats: event.seats,
      imageUrl: event.image_url || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setSelectedEventId(null);
    setForm(initialFormState);
  };

  const validateForm = () => {
    if (!form.title || !form.description || !form.date || !form.venue) {
      setError("All event fields except image URL are required");
      return false;
    }

    if (Number(form.seats) < 0) {
      setError("Seats cannot be negative");
      return false;
    }

    return true;
  };

  const onSubmit = async (eventArg) => {
    eventArg.preventDefault();
    clearMessages();

    if (!validateForm()) return;

    const payload = {
      title: form.title,
      description: form.description,
      category: form.category,
      date: form.date,
      venue: form.venue,
      seats: Number(form.seats),
      imageUrl: form.imageUrl
    };

    try {
      setSaving(true);
      if (selectedEventId) {
        await eventService.updateEvent(selectedEventId, payload);
        setSuccess("Event updated successfully");
        showToast("Event updated");
      } else {
        await eventService.createEvent(payload);
        setSuccess("Event created successfully");
        showToast("Event created");
      }
      await loadAdminData();
      resetForm();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to save event");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (eventId) => {
    clearMessages();
    const confirmed = window.confirm("Delete this event?");
    if (!confirmed) return;

    try {
      await eventService.deleteEvent(eventId);
      setSuccess("Event deleted successfully");
      showToast("Event deleted");
      await loadAdminData();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to delete event");
    }
  };

  const onExportBookings = async () => {
    clearMessages();
    try {
      const csvBlob = await bookingService.exportCsv();
      const url = URL.createObjectURL(csvBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "event-bookings.csv";
      link.click();
      URL.revokeObjectURL(url);
      showToast("Bookings CSV exported");
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to export bookings");
    }
  };

  const dashboardStats = useMemo(() => {
    const totalSeats = events.reduce((sum, event) => sum + Number(event.seats || 0), 0);
    return [
      { label: "Events live", value: events.length, icon: FiCalendar },
      { label: "Seats available", value: totalSeats, icon: FiUsers },
      { label: "Recent bookings", value: bookings.length, icon: FiDownload },
      { label: "Categories", value: new Set(events.map((event) => event.category)).size, icon: FiBarChart2 }
    ];
  }, [bookings.length, events]);

  const categoryDistribution = useMemo(() => {
    const counts = events.reduce((acc, event) => {
      const category = event.category || "Event";
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});
    const max = Math.max(1, ...Object.values(counts));
    return Object.entries(counts).map(([category, count]) => ({ category, count, percent: (count / max) * 100 }));
  }, [events]);

  if (loading) return <Loader message="Loading admin panel..." />;

  return (
    <div className="page-shell pt-32 pb-20">
      <div className="grid gap-8 xl:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="premium-card h-fit p-5 xl:sticky xl:top-28">
          <div className="mb-8">
            <p className="text-sm font-bold uppercase tracking-[0.24em] text-accent">Admin</p>
            <h1 className="mt-2 font-display text-3xl font-black">Control Room</h1>
          </div>
          <nav className="grid gap-2 text-sm font-semibold text-slate-300">
            {["Overview", "Create Event", "Recent Bookings", "All Events"].map((item) => (
              <a className="rounded-xl px-4 py-3 transition hover:bg-white/10 hover:text-white" href="#admin-events" key={item}>
                {item}
              </a>
            ))}
          </nav>
          <button className="primary-button mt-8 w-full" onClick={onExportBookings} type="button">
            <FiDownload />
            Export CSV
          </button>
        </aside>

        <div className="grid gap-8">
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {dashboardStats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div className="glass-panel rounded-2xl p-5" key={stat.label}>
                  <Icon className="mb-5 text-accent" size={24} />
                  <strong className="font-display text-3xl">{stat.value}</strong>
                  <p className="mt-2 text-sm text-muted">{stat.label}</p>
                </div>
              );
            })}
          </section>

          <AlertMessage type="success" message={success} />
          <AlertMessage message={error} />

          <section className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <motion.form initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} onSubmit={onSubmit} className="premium-card p-6">
              <div className="mb-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Quick action</p>
                  <h2 className="mt-2 font-display text-2xl font-bold">{selectedEventId ? "Update Event" : "Create Event"}</h2>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                  {selectedEventId ? <FiEdit3 /> : <FiPlus />}
                </div>
              </div>

              <div className="grid gap-4">
                <input className="form-field" name="title" onChange={onChange} placeholder="Title" required value={form.title} />
                <textarea className="form-field min-h-32 resize-none" name="description" onChange={onChange} placeholder="Description" required value={form.description} />
                <select className="form-field" name="category" onChange={onChange} required value={form.category}>
                  {categories.map((category) => (
                    <option className="bg-surface" key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <input className="form-field" name="date" onChange={onChange} required type="datetime-local" value={form.date} />
                <input className="form-field" name="venue" onChange={onChange} placeholder="Venue" required value={form.venue} />
                <input className="form-field" min={0} name="seats" onChange={onChange} placeholder="Available Seats" required type="number" value={form.seats} />
                <input className="form-field" name="imageUrl" onChange={onChange} placeholder="Image URL (optional)" value={form.imageUrl} />
                <div className="flex gap-3">
                  <button className="primary-button flex-1" disabled={saving} type="submit">
                    <FiSave />
                    {saving ? "Saving..." : selectedEventId ? "Update Event" : "Create Event"}
                  </button>
                  {selectedEventId && (
                    <button className="secondary-button" onClick={resetForm} type="button">
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </motion.form>

            <div className="grid gap-8">
              <section className="premium-card p-6">
                <h2 className="font-display text-2xl font-bold">Category chart</h2>
                <div className="mt-6 grid gap-4">
                  {categoryDistribution.length === 0 ? (
                    <p className="text-sm text-muted">No event data yet.</p>
                  ) : (
                    categoryDistribution.map((item) => (
                      <div key={item.category}>
                        <div className="mb-2 flex justify-between text-sm">
                          <span className="font-semibold">{item.category}</span>
                          <span className="text-muted">{item.count}</span>
                        </div>
                        <div className="h-3 overflow-hidden rounded-full bg-white/10">
                          <div className="h-full rounded-full bg-premium-gradient" style={{ width: `${item.percent}%` }} />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>

              <section className="premium-card p-6">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="font-display text-2xl font-bold">Recent Bookings</h2>
                  <Badge tone="secondary">{bookings.length} shown</Badge>
                </div>
                <div className="grid gap-3">
                  {!bookings.length ? (
                    <p className="text-sm text-muted">No recent bookings available.</p>
                  ) : (
                    bookings.slice(0, 5).map((booking) => (
                      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4" key={booking.id}>
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-bold">{booking.event_title || `Booking #${booking.id}`}</h3>
                            <p className="mt-1 text-sm text-muted">{booking.user_email || booking.email || "Registered user"}</p>
                          </div>
                          <Badge tone="success">{booking.tickets_count || 1} tickets</Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>
          </section>

          <section className="premium-card overflow-hidden" id="admin-events">
            <div className="flex flex-col gap-4 border-b border-white/10 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Inventory</p>
                <h2 className="mt-2 font-display text-2xl font-bold">All Events</h2>
              </div>
              <button className="secondary-button" onClick={onExportBookings} type="button">
                <FiDownload />
                Export Bookings CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left">
                <thead className="bg-white/[0.03] text-xs uppercase tracking-[0.16em] text-muted">
                  <tr>
                    <th className="table-cell">Title</th>
                    <th className="table-cell">Category</th>
                    <th className="table-cell">Date</th>
                    <th className="table-cell">Venue</th>
                    <th className="table-cell">Seats</th>
                    <th className="table-cell">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {!events.length ? (
                    <tr>
                      <td className="table-cell text-center text-muted" colSpan={6}>
                        No events yet.
                      </td>
                    </tr>
                  ) : (
                    events.map((event) => (
                      <tr className="transition hover:bg-white/[0.03]" key={event.id}>
                        <td className="table-cell font-semibold">{event.title}</td>
                        <td className="table-cell">{event.category || "Event"}</td>
                        <td className="table-cell">{formatDateTime(event.date)}</td>
                        <td className="table-cell">{event.venue}</td>
                        <td className="table-cell">{event.seats}</td>
                        <td className="table-cell">
                          <div className="flex gap-2">
                            <button className="secondary-button px-3 py-2 text-xs" onClick={() => startEdit(event)} type="button">
                              <FiEdit3 />
                              Edit
                            </button>
                            <button className="secondary-button px-3 py-2 text-xs text-red-100" onClick={() => onDelete(event.id)} type="button">
                              <FiTrash2 />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default AdminEventsPage;
