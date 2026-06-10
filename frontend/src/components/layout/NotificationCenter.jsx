import { useEffect, useRef, useState } from "react";
import { FiBell, FiCheck, FiTrash2, FiZap } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { notificationService } from "../../services/notificationService";

const typeAccent = {
  booking_confirmed: "text-emerald-300",
  event_cancelled: "text-red-300",
  event_created: "text-accent",
  event_reminder: "text-amber-300",
  seat_availability: "text-secondary",
  payment_received: "text-primary",
  event_started: "text-accent"
};

function NotificationCenter() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const panelRef = useRef(null);

  useEffect(() => {
    loadNotifications();
    loadUnreadCount();

    const socket = notificationService.getSocket();
    if (socket) {
      notificationService.onNotification((data) => {
        setNotifications((current) => [
          {
            id: Date.now(),
            title: data.title,
            message: data.message,
            type: data.type,
            is_read: false,
            created_at: new Date().toISOString()
          },
          ...current
        ]);
        setUnreadCount((count) => count + 1);
      });
    }

    return () => {
      notificationService.offNotification();
    };
  }, []);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const loadNotifications = async () => {
    setIsLoading(true);
    try {
      const response = await notificationService.getNotifications(1, 10);
      setNotifications(response.data.notifications);
    } catch (error) {
      console.error("Failed to load notifications:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadUnreadCount = async () => {
    try {
      const count = await notificationService.getUnreadCount();
      setUnreadCount(count);
    } catch (error) {
      console.error("Failed to load unread count:", error);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationService.markAsRead(notificationId);
      setNotifications((current) =>
        current.map((notification) =>
          notification.id === notificationId ? { ...notification, is_read: true } : notification
        )
      );
      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (error) {
      console.error("Failed to mark as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((current) => current.map((notification) => ({ ...notification, is_read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  const handleDelete = async (notificationId) => {
    try {
      await notificationService.deleteNotification(notificationId);
      setNotifications((current) => current.filter((notification) => notification.id !== notificationId));
    } catch (error) {
      console.error("Failed to delete notification:", error);
    }
  };

  const handleGenerateTest = async () => {
    setIsGenerating(true);
    try {
      await notificationService.generateTestNotifications();
      window.setTimeout(() => {
        loadNotifications();
        loadUnreadCount();
      }, 500);
    } catch (error) {
      console.error("Failed to generate test notifications:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      <button className="icon-button relative" onClick={() => setOpen((current) => !current)} type="button">
        <FiBell />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            className="absolute right-0 top-14 z-50 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-white/10 bg-surface/95 shadow-2xl shadow-black/40 backdrop-blur-xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 p-4">
              <div>
                <h3 className="font-display text-lg font-bold">Notifications</h3>
                <p className="text-xs text-muted">{unreadCount} unread updates</p>
              </div>
              <button
                className="secondary-button px-3 py-2 text-xs"
                disabled={isGenerating}
                onClick={handleGenerateTest}
                type="button"
              >
                <FiZap />
                {isGenerating ? "Creating" : "Test"}
              </button>
            </div>

            {unreadCount > 0 && (
              <button
                className="w-full border-b border-white/10 px-4 py-3 text-left text-xs font-bold uppercase tracking-[0.16em] text-accent transition hover:bg-white/5"
                onClick={handleMarkAllAsRead}
                type="button"
              >
                Mark all as read
              </button>
            )}

            <div className="max-h-96 overflow-y-auto">
              {isLoading ? (
                <div className="p-5 text-sm text-muted">Loading updates...</div>
              ) : notifications.length === 0 ? (
                <div className="p-5 text-sm text-muted">No notifications yet.</div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`border-b border-white/10 p-4 transition hover:bg-white/5 ${
                      notification.is_read ? "opacity-70" : "bg-white/[0.03]"
                    }`}
                  >
                    <div className="flex gap-3">
                      <div
                        className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 ${
                          typeAccent[notification.type] || "text-accent"
                        }`}
                      >
                        <FiBell />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <h4 className="text-sm font-bold">{notification.title}</h4>
                          <div className="flex shrink-0 gap-1">
                            {!notification.is_read && (
                              <button
                                className="rounded-lg p-1.5 text-accent transition hover:bg-white/10"
                                onClick={() => handleMarkAsRead(notification.id)}
                                title="Mark as read"
                                type="button"
                              >
                                <FiCheck />
                              </button>
                            )}
                            <button
                              className="rounded-lg p-1.5 text-red-300 transition hover:bg-white/10"
                              onClick={() => handleDelete(notification.id)}
                              title="Delete"
                              type="button"
                            >
                              <FiTrash2 />
                            </button>
                          </div>
                        </div>
                        <p className="mt-1 text-sm leading-5 text-muted">{notification.message}</p>
                        <p className="mt-2 text-xs text-slate-500">
                          {new Date(notification.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default NotificationCenter;
