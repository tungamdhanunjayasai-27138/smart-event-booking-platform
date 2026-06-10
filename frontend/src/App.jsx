import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import AppNavbar from "./components/layout/AppNavbar";
import Footer from "./components/layout/Footer";
import Loader from "./components/ui/Loader";
import ProtectedRoute from "./routes/ProtectedRoute";

const HomePage = lazy(() => import("./pages/HomePage"));
const EventDetailsPage = lazy(() => import("./pages/EventDetailsPage"));
const BookingPage = lazy(() => import("./pages/BookingPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const SignupPage = lazy(() => import("./pages/SignupPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const AdminEventsPage = lazy(() => import("./pages/AdminEventsPage"));
const CalendarPage = lazy(() => import("./pages/CalendarPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

function App() {
  return (
    <div className="min-h-screen overflow-hidden bg-midnight text-white">
      <AppNavbar />
      <main>
        <Suspense fallback={<Loader message="Loading experience..." />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/events/:id" element={<EventDetailsPage />} />
            <Route
              path="/events/:id/book"
              element={
                <ProtectedRoute>
                  <BookingPage />
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/events"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminEventsPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

export default App;
