import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiDownload, FiMail, FiRefreshCw, FiTag, FiTrendingUp, FiUsers, FiXCircle } from "react-icons/fi";
import AlertMessage from "../components/ui/AlertMessage";
import Badge from "../components/ui/Badge";
import EmptyState from "../components/ui/EmptyState";
import Loader from "../components/ui/Loader";
import Skeleton from "../components/ui/Skeleton";
import { bookingService } from "../services/bookingService";
import { receiptService } from "../services/receiptService";
import { useToast } from "../contexts/ToastContext";
import { fadeUp, staggerContainer, viewportOnce } from "../animations/variants";
import { fallbackEventImages } from "../utils/eventAssets";
import { formatDateTime } from "../utils/formatters";

function formatPaymentDetails(booking) {
  if (booking.payment_method === "upi") {
    return `UPI via ${booking.upi_id || "saved UPI"}`;
  }
  return `${booking.card_brand || "Card"} ending in ${booking.card_last4 || "----"}`;
}

function DashboardPage() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [cancellingId, setCancellingId] = useState(null);
  const [receiptLoadingId, setReceiptLoadingId] = useState(null);
  const [receiptByBookingId, setReceiptByBookingId] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await bookingService.myBookings();
      setBookings(response.data);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Could not load your bookings");
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (bookingId) => {
    const confirmed = window.confirm("Cancel this booking and restore the seats?");
    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      setError("");
      await bookingService.cancelBooking(bookingId);
      showToast("Booking cancelled");
      await fetchBookings();
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Could not cancel booking");
    } finally {
      setCancellingId(null);
    }
  };

  const toggleReceipt = async (bookingId) => {
    if (receiptByBookingId[bookingId]) {
      setReceiptByBookingId((current) => {
        const next = { ...current };
        delete next[bookingId];
        return next;
      });
      return;
    }

    try {
      setReceiptLoadingId(bookingId);
      setError("");
      const receipt = await receiptService.getReceiptData(bookingId);
      setReceiptByBookingId((current) => ({ ...current, [bookingId]: receipt }));
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Could not load receipt");
    } finally {
      setReceiptLoadingId(null);
    }
  };

  const downloadReceipt = async (bookingId) => {
    try {
      setError("");
      const blob = await receiptService.downloadReceipt(bookingId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `receipt-${bookingId}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Could not download receipt");
    }
  };

  const emailReceipt = async (bookingId) => {
    try {
      setError("");
      await receiptService.emailReceipt(bookingId);
      showToast("Receipt emailed");
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Could not email receipt");
    }
  };

  const stats = useMemo(() => {
    const activeBookings = bookings.filter((booking) => booking.status !== "cancelled");
    const totalTickets = activeBookings.reduce((sum, booking) => sum + Number(booking.tickets_count || 0), 0);
    return [
      { label: "Active bookings", value: activeBookings.length, icon: FiTag },
      { label: "Tickets reserved", value: totalTickets, icon: FiUsers },
      { label: "Receipts ready", value: activeBookings.length, icon: FiDownload },
      { label: "Upcoming trips", value: activeBookings.length, icon: FiTrendingUp }
    ];
  }, [bookings]);

  if (loading) {
    return (
      <div className="page-shell pt-32 pb-20">
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton className="h-36" key={index} />
          ))}
        </div>
        <Loader message="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="page-shell pt-32 pb-20">
      <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="mb-10">
        <motion.p variants={fadeUp} className="text-sm font-bold uppercase tracking-[0.28em] text-accent">
          My dashboard
        </motion.p>
        <motion.h1 variants={fadeUp} className="mt-3 font-display text-4xl font-black md:text-6xl">
          Tickets, receipts, and reminders
        </motion.h1>
        <motion.p variants={fadeUp} className="mt-4 max-w-2xl text-muted">
          Manage confirmed bookings, download QR receipts, and keep your event plans organized.
        </motion.p>
      </motion.div>

      <AlertMessage message={error} />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div className="glass-panel rounded-2xl p-5" key={stat.label}>
              <Icon className="mb-5 text-accent" size={24} />
              <strong className="font-display text-3xl">{stat.value}</strong>
              <p className="mt-2 text-sm text-muted">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {!bookings.length ? (
        <EmptyState
          title="No bookings yet"
          message="Explore the marketplace and reserve your first seat."
          actionLabel="Browse events"
          actionTo="/"
        />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="grid gap-6 lg:grid-cols-2"
        >
          {bookings.map((booking, index) => {
            const receipt = receiptByBookingId[booking.id];
            const isCancelled = booking.status === "cancelled";
            return (
              <motion.article variants={fadeUp} className="premium-card overflow-hidden" key={booking.id}>
                <div className="grid md:grid-cols-[15rem_1fr]">
                  <img
                    src={booking.event_image_url || fallbackEventImages[index % fallbackEventImages.length]}
                    alt={booking.event_title}
                    className="h-full min-h-64 w-full object-cover"
                    loading="lazy"
                  />
                  <div className="p-6">
                    <div className="mb-4 flex flex-wrap gap-2">
                      <Badge tone={isCancelled ? "danger" : "success"}>{booking.status || booking.payment_status}</Badge>
                      <Badge tone="accent">{booking.tickets_count} tickets</Badge>
                    </div>
                    <h2 className="font-display text-2xl font-bold">{booking.event_title}</h2>
                    <div className="mt-4 grid gap-2 text-sm text-slate-300">
                      <span>{formatDateTime(booking.event_date)}</span>
                      <span>{booking.event_venue}</span>
                      <span>{formatPaymentDetails(booking)}</span>
                    </div>

                    {!isCancelled && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        <button className="secondary-button px-3 py-2 text-xs" disabled={receiptLoadingId === booking.id} onClick={() => toggleReceipt(booking.id)} type="button">
                          <FiRefreshCw />
                          {receipt ? "Hide Receipt" : receiptLoadingId === booking.id ? "Loading..." : "Receipt"}
                        </button>
                        <button className="secondary-button px-3 py-2 text-xs" onClick={() => downloadReceipt(booking.id)} type="button">
                          <FiDownload />
                          PDF
                        </button>
                        <button className="secondary-button px-3 py-2 text-xs" onClick={() => emailReceipt(booking.id)} type="button">
                          <FiMail />
                          Email
                        </button>
                        <button className="secondary-button px-3 py-2 text-xs text-red-100" disabled={cancellingId === booking.id} onClick={() => cancelBooking(booking.id)} type="button">
                          <FiXCircle />
                          {cancellingId === booking.id ? "Cancelling..." : "Cancel"}
                        </button>
                      </div>
                    )}

                    {receipt && (
                      <div className="mt-5 grid gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:grid-cols-[1fr_auto]">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Transaction</p>
                          <strong className="mt-1 block">{receipt.payment.transactionId}</strong>
                          <p className="mt-3 text-xs font-bold uppercase tracking-[0.16em] text-muted">Paid</p>
                          <strong className="mt-1 block capitalize">{receipt.payment.status}</strong>
                        </div>
                        {receipt.qrCode && (
                          <img src={receipt.qrCode} alt={`QR code for booking ${booking.id}`} className="h-28 w-28 rounded-xl bg-white p-2" />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      )}

      <div className="mt-10">
        <Link className="primary-button" to="/">
          Explore more events
        </Link>
      </div>
    </div>
  );
}

export default DashboardPage;
