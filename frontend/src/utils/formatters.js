export function formatDate(value, options = {}) {
  if (!value) return "Date TBA";
  return new Date(value).toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...options
  });
}

export function formatDateTime(value) {
  if (!value) return "Date TBA";
  return new Date(value).toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function formatTime(value) {
  if (!value) return "Time TBA";
  return new Date(value).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function formatPrice(event) {
  if (event?.price || event?.ticket_price) {
    return `INR ${Number(event.price || event.ticket_price).toLocaleString("en-IN")}`;
  }
  return "Free";
}

export function getSeatStatus(seats = 0) {
  const seatCount = Number(seats || 0);
  if (seatCount <= 0) return { label: "Sold out", tone: "danger" };
  if (seatCount <= 20) return { label: "Few seats left", tone: "warning" };
  return { label: "Seats open", tone: "success" };
}

export function truncateText(value = "", length = 130) {
  if (!value || value.length <= length) return value;
  return `${value.slice(0, length).trim()}...`;
}

export function getInitials(name = "User") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function monthKey(value) {
  return new Date(value).toLocaleDateString(undefined, { month: "long", year: "numeric" });
}
