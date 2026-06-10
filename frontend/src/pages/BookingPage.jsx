import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiCheckCircle,
  FiCreditCard,
  FiDownload,
  FiLock,
  FiMinus,
  FiPlus,
  FiShield,
  FiSmartphone,
  FiTag
} from "react-icons/fi";
import AlertMessage from "../components/ui/AlertMessage";
import Badge from "../components/ui/Badge";
import Loader from "../components/ui/Loader";
import { bookingService } from "../services/bookingService";
import { eventService } from "../services/eventService";
import { otpService } from "../services/otpService";
import { receiptService } from "../services/receiptService";
import { useToast } from "../contexts/ToastContext";
import { fadeUp, staggerContainer } from "../animations/variants";
import { formatDateTime, formatPrice } from "../utils/formatters";
import { getEventImage } from "../utils/eventAssets";

function getApiErrorMessage(apiError, fallbackMessage) {
  const responseData = apiError.response?.data;
  if (Array.isArray(responseData?.errors) && responseData.errors.length > 0) {
    return responseData.errors[0].msg;
  }

  return responseData?.message || fallbackMessage;
}

const steps = ["Select Event", "Ticket Quantity", "Review Summary", "Confirm Booking", "Success"];

function BookingPage() {
  const { showToast } = useToast();
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [ticketsCount, setTicketsCount] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [cardHolderName, setCardHolderName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiryMonth, setExpiryMonth] = useState("");
  const [expiryYear, setExpiryYear] = useState("");
  const [cvv, setCvv] = useState("");
  const [upiId, setUpiId] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [otpId, setOtpId] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpDelivery, setOtpDelivery] = useState(null);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [receiptDownloading, setReceiptDownloading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadEvent();
  }, [id]);

  const loadEvent = async () => {
    try {
      setLoading(true);
      const response = await eventService.getEvent(id);
      setEvent(response.data);
    } catch (apiError) {
      setError(getApiErrorMessage(apiError, "Unable to load event"));
    } finally {
      setLoading(false);
    }
  };

  const currentStep = useMemo(() => {
    if (bookingSuccess) return 5;
    if (otpVerified) return 4;
    if (ticketsCount > 0 && (cardHolderName || upiId || cardNumber)) return 3;
    if (ticketsCount > 0) return 2;
    return 1;
  }, [bookingSuccess, cardHolderName, cardNumber, otpVerified, ticketsCount, upiId]);

  const summary = useMemo(
    () => [
      { label: "Event", value: event?.title || "-" },
      { label: "Date", value: event?.date ? formatDateTime(event.date) : "-" },
      { label: "Tickets", value: ticketsCount || 0 },
      { label: "Payment", value: paymentMethod.toUpperCase() },
      { label: "Total", value: formatPrice(event) }
    ],
    [event, paymentMethod, ticketsCount]
  );

  const incrementTickets = () => {
    setTicketsCount((current) => Math.min(10, Number(event?.seats || 1), current + 1));
  };

  const decrementTickets = () => {
    setTicketsCount((current) => Math.max(1, current - 1));
  };

  const onSubmit = async (eventArg) => {
    eventArg.preventDefault();
    setError("");
    setBookingSuccess(null);
    setReceipt(null);

    if (!ticketsCount || ticketsCount < 1 || ticketsCount > 10) {
      setError("Please select between 1 and 10 tickets");
      return;
    }

    if (ticketsCount > event.seats) {
      setError(`Only ${event.seats} seats are available`);
      return;
    }

    if (!cardHolderName.trim()) {
      setError(paymentMethod === "upi" ? "Enter the payer name" : "Enter the name shown on the card");
      return;
    }

    if (paymentMethod === "card") {
      if (cardNumber.replace(/\s+/g, "").length < 13) {
        setError("Enter a valid card number");
        return;
      }

      if (!expiryMonth || !expiryYear) {
        setError("Enter the card expiry month and year");
        return;
      }

      if (!/^\d{3,4}$/.test(cvv)) {
        setError("Enter a valid CVV");
        return;
      }
    }

    if (paymentMethod === "upi" && !/^[a-zA-Z0-9.\-_]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim())) {
      setError("Enter a valid UPI ID");
      return;
    }

    if (!otpVerified || !otpId) {
      setError("Please verify the payment OTP before confirming the booking");
      return;
    }

    try {
      setSubmitting(true);
      const response = await bookingService.createBooking({
        eventId: Number(id),
        ticketsCount: Number(ticketsCount),
        paymentMethod,
        cardHolderName: cardHolderName.trim(),
        cardNumber: paymentMethod === "card" ? cardNumber.replace(/\s+/g, "") : "",
        expiryMonth: paymentMethod === "card" ? Number(expiryMonth) : "",
        expiryYear: paymentMethod === "card" ? Number(expiryYear) : "",
        cvv: paymentMethod === "card" ? cvv : "",
        upiId: paymentMethod === "upi" ? upiId.trim().toLowerCase() : "",
        otpId: Number(otpId)
      });

      setBookingSuccess(response.data);
      const receiptResponse = await receiptService.getReceiptData(response.data.bookingId);
      setReceipt(receiptResponse);
      showToast("Booking confirmed");
      setCardNumber("");
      setCvv("");
      setUpiId("");
      setOtpCode("");
      setOtpId("");
      setOtpVerified(false);
      setOtpDelivery(null);
      await loadEvent();
    } catch (apiError) {
      setError(getApiErrorMessage(apiError, "Booking failed"));
    } finally {
      setSubmitting(false);
    }
  };

  const sendPaymentOtp = async () => {
    try {
      setOtpSending(true);
      setError("");
      const response = await otpService.generate("payment");
      setOtpId(response.otpId);
      setOtpVerified(false);
      setOtpDelivery(response);
      showToast(response.emailSent ? `OTP sent to ${response.email}` : "OTP generated for testing");
    } catch (apiError) {
      setError(getApiErrorMessage(apiError, "Could not send OTP"));
    } finally {
      setOtpSending(false);
    }
  };

  const verifyPaymentOtp = async () => {
    if (!otpCode.trim()) {
      setError("Enter the OTP sent to your email");
      return;
    }

    try {
      setOtpVerifying(true);
      setError("");
      await otpService.verify({ otpCode: otpCode.trim(), purpose: "payment" });
      setOtpVerified(true);
      showToast("OTP verified");
    } catch (apiError) {
      setOtpVerified(false);
      setError(getApiErrorMessage(apiError, "Invalid or expired OTP"));
    } finally {
      setOtpVerifying(false);
    }
  };

  const downloadReceipt = async () => {
    if (!bookingSuccess?.bookingId) return;
    try {
      setReceiptDownloading(true);
      setError("");
      const blob = await receiptService.downloadReceipt(bookingSuccess.bookingId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `ticket-${bookingSuccess.bookingId}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (apiError) {
      setError(getApiErrorMessage(apiError, "Could not download ticket"));
    } finally {
      setReceiptDownloading(false);
    }
  };

  if (loading) return <Loader message="Preparing secure checkout..." />;

  return (
    <div className="page-shell pt-32 pb-20">
      <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="mb-10">
        <motion.p variants={fadeUp} className="text-sm font-bold uppercase tracking-[0.28em] text-accent">
          Secure booking
        </motion.p>
        <motion.h1 variants={fadeUp} className="mt-3 font-display text-4xl font-black md:text-6xl">
          Reserve your seat
        </motion.h1>
        <motion.p variants={fadeUp} className="mt-4 max-w-2xl text-muted">
          A smoother checkout with OTP verification, receipt generation, and QR-ready confirmation.
        </motion.p>
      </motion.div>

      <div className="mb-8 grid gap-3 md:grid-cols-5">
        {steps.map((step, index) => {
          const active = currentStep >= index + 1;
          return (
            <div
              className={`rounded-2xl border p-4 transition ${
                active ? "border-accent/40 bg-accent/10 text-white" : "border-white/10 bg-white/[0.03] text-muted"
              }`}
              key={step}
            >
              <span className="text-xs font-bold uppercase tracking-[0.16em]">Step {index + 1}</span>
              <p className="mt-2 font-bold">{step}</p>
            </div>
          );
        })}
      </div>

      <AlertMessage message={error} />

      {bookingSuccess ? (
        <motion.section initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="relative overflow-hidden rounded-3xl border border-emerald-400/30 bg-emerald-500/10 p-8 text-center shadow-2xl shadow-emerald-950/30">
          <motion.div
            animate={{ scale: [1, 1.08, 1], opacity: [0.55, 1, 0.55] }}
            transition={{ duration: 2.8, repeat: Infinity }}
            className="absolute left-1/2 top-10 h-40 w-40 -translate-x-1/2 rounded-full bg-emerald-400/20 blur-3xl"
          />
          <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-200">
            <FiCheckCircle size={42} />
          </div>
          <h2 className="relative mt-6 font-display text-4xl font-black">Booking Confirmed</h2>
          <p className="relative mt-3 text-muted">Booking ID: {bookingSuccess.bookingId}</p>

          <div className="relative mx-auto mt-8 grid max-w-4xl gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-muted">Payment</p>
              <strong className="mt-1 block">
                {bookingSuccess.paymentMethod === "upi"
                  ? `UPI via ${bookingSuccess.upiId}`
                  : `${bookingSuccess.cardBrand} ending in ${bookingSuccess.cardLast4}`}
              </strong>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-muted">Remaining seats</p>
              <strong className="mt-1 block">{bookingSuccess.remainingSeats}</strong>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-muted">Transaction</p>
              <strong className="mt-1 block">{receipt?.payment?.transactionId || "Generated"}</strong>
            </div>
          </div>

          {receipt?.qrCode && (
            <div className="relative mx-auto mt-8 w-fit rounded-3xl border border-white/10 bg-white p-4">
              <img src={receipt.qrCode} alt="Booking QR code" className="h-40 w-40" />
            </div>
          )}

          <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <button className="primary-button" disabled={receiptDownloading} onClick={downloadReceipt} type="button">
              <FiDownload />
              {receiptDownloading ? "Downloading..." : "Download Ticket"}
            </button>
            <Link className="secondary-button" to="/dashboard">
              View My Bookings
            </Link>
          </div>
        </motion.section>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <form className="grid gap-6" onSubmit={onSubmit}>
            <section className="premium-card overflow-hidden">
              <div className="grid md:grid-cols-[18rem_1fr]">
                <img src={getEventImage(event)} alt={event?.title} className="h-full min-h-72 w-full object-cover" />
                <div className="p-6">
                  <Badge tone="accent">{event?.category || "Event"}</Badge>
                  <h2 className="mt-4 font-display text-3xl font-bold">{event?.title}</h2>
                  <p className="mt-3 text-sm leading-7 text-muted">{event?.description}</p>
                  <div className="mt-5 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
                    <span>{event?.date ? formatDateTime(event.date) : "-"}</span>
                    <span>{event?.venue}</span>
                    <span>{event?.seats ?? 0} seats available</span>
                    <span>{formatPrice(event)}</span>
                  </div>
                </div>
              </div>
            </section>

            <section className="premium-card p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Ticket quantity</p>
                  <h3 className="mt-2 font-display text-2xl font-bold">Choose your access</h3>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-2">
                  <button className="icon-button" onClick={decrementTickets} type="button">
                    <FiMinus />
                  </button>
                  <input
                    className="w-20 bg-transparent text-center font-display text-3xl font-bold outline-none"
                    max={10}
                    min={1}
                    onChange={(eventArg) => setTicketsCount(Number(eventArg.target.value))}
                    type="number"
                    value={ticketsCount}
                  />
                  <button className="icon-button" onClick={incrementTickets} type="button">
                    <FiPlus />
                  </button>
                </div>
              </div>
            </section>

            <section className="premium-card p-6">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Payment details</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {[
                  { label: "Credit or Debit Card", value: "card", icon: FiCreditCard },
                  { label: "UPI", value: "upi", icon: FiSmartphone }
                ].map((method) => {
                  const Icon = method.icon;
                  const selected = paymentMethod === method.value;
                  return (
                    <button
                      className={`rounded-2xl border p-4 text-left transition ${
                        selected ? "border-accent/50 bg-accent/10" : "border-white/10 bg-white/[0.03] hover:bg-white/10"
                      }`}
                      key={method.value}
                      onClick={() => setPaymentMethod(method.value)}
                      type="button"
                    >
                      <Icon className="mb-4 text-accent" />
                      <span className="font-bold">{method.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 grid gap-4">
                <label>
                  <span className="form-label">{paymentMethod === "upi" ? "Payer Name" : "Name on Card"}</span>
                  <input className="form-field" onChange={(eventArg) => setCardHolderName(eventArg.target.value)} placeholder="Aditi Sharma" required value={cardHolderName} />
                </label>

                {paymentMethod === "card" ? (
                  <>
                    <label>
                      <span className="form-label">Card Number</span>
                      <input className="form-field" inputMode="numeric" maxLength={19} onChange={(eventArg) => setCardNumber(eventArg.target.value)} placeholder="4242 4242 4242 4242" required value={cardNumber} />
                    </label>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <label>
                        <span className="form-label">Expiry Month</span>
                        <input className="form-field" max={12} min={1} onChange={(eventArg) => setExpiryMonth(eventArg.target.value)} placeholder="12" required type="number" value={expiryMonth} />
                      </label>
                      <label>
                        <span className="form-label">Expiry Year</span>
                        <input className="form-field" max={new Date().getFullYear() + 20} min={new Date().getFullYear()} onChange={(eventArg) => setExpiryYear(eventArg.target.value)} placeholder="2028" required type="number" value={expiryYear} />
                      </label>
                      <label>
                        <span className="form-label">CVV</span>
                        <input className="form-field" inputMode="numeric" maxLength={4} onChange={(eventArg) => setCvv(eventArg.target.value)} placeholder="123" required type="password" value={cvv} />
                      </label>
                    </div>
                  </>
                ) : (
                  <label>
                    <span className="form-label">UPI ID</span>
                    <input className="form-field" onChange={(eventArg) => setUpiId(eventArg.target.value)} placeholder="aditi@oksbi" required value={upiId} />
                  </label>
                )}
              </div>
            </section>

            <section className="premium-card p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                  <FiLock />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Email OTP Verification</p>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    Confirm the payment intent before the backend creates your booking.
                  </p>
                  <div className="mt-5 grid gap-3 lg:grid-cols-[1fr_auto_auto]">
                    <input
                      className="form-field"
                      inputMode="numeric"
                      maxLength={10}
                      onChange={(eventArg) => {
                        setOtpCode(eventArg.target.value);
                        setOtpVerified(false);
                      }}
                      placeholder="Enter OTP"
                      value={otpCode}
                    />
                    <button className="secondary-button" disabled={otpSending} onClick={sendPaymentOtp} type="button">
                      {otpSending ? "Sending..." : otpId ? "Resend OTP" : "Send OTP"}
                    </button>
                    <button className="primary-button" disabled={otpVerifying || !otpId} onClick={verifyPaymentOtp} type="button">
                      {otpVerifying ? "Checking..." : "Verify"}
                    </button>
                  </div>
                  <p className={`mt-3 text-sm ${otpVerified ? "text-emerald-300" : "text-muted"}`}>
                    {otpVerified
                      ? "OTP verified. You can confirm the booking."
                      : otpDelivery?.emailSent
                        ? `OTP sent to ${otpDelivery.email}.`
                        : otpDelivery?.devOtp
                          ? `SMTP is not configured. Test OTP: ${otpDelivery.devOtp}`
                          : "A 6-digit OTP is required before payment is accepted."}
                  </p>
                </div>
              </div>
            </section>

            <button className="primary-button text-base" disabled={submitting || !event?.seats} type="submit">
              <FiShield />
              {submitting ? "Booking..." : "Confirm Booking"}
            </button>
          </form>

          <aside>
            <div className="sticky top-28 rounded-3xl border border-white/10 bg-surface/90 p-6 shadow-2xl shadow-black/30 backdrop-blur-xl">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                  <FiTag />
                </div>
                <div>
                  <p className="text-sm text-muted">Order summary</p>
                  <h2 className="font-display text-2xl font-bold">Review</h2>
                </div>
              </div>
              <div className="grid gap-4">
                {summary.map((item) => (
                  <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-3" key={item.label}>
                    <span className="text-sm text-muted">{item.label}</span>
                    <strong className="max-w-[12rem] text-right text-sm">{item.value}</strong>
                  </div>
                ))}
              </div>
              <Link className="secondary-button mt-6 w-full" to={`/events/${id}`}>
                Back to Event
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default BookingPage;
