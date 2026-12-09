import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Calendar, Clock, MapPin, Plus, XCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { fetchUserBookings, updateBookingStatus } from "@/lib/api";
import type { Booking, BookingStatus } from "@/types";

const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-accent text-accent-foreground",
  completed: "bg-slate-200 text-slate-700",
  cancelled: "bg-red-100 text-red-700",
};

function getTodayStr() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000).toISOString().split("T")[0];
}

export function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"upcoming" | "history">("upcoming");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    fetchUserBookings(user.id)
      .then(setBookings)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [user]);

  const today = getTodayStr();

  const { upcoming, history } = useMemo(() => {
    const up: Booking[] = [];
    const hist: Booking[] = [];
    for (const b of bookings) {
      const isUpcoming =
        b.booking_date >= today &&
        b.status !== "cancelled" &&
        b.status !== "completed";
      if (isUpcoming) up.push(b);
      else hist.push(b);
    }
    return { upcoming: up, history: hist };
  }, [bookings, today]);

  const handleCancel = async (bookingId: string) => {
    setCancellingId(bookingId);
    setError("");
    try {
      await updateBookingStatus(bookingId, "cancelled");
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: "cancelled" } : b))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cancel booking.");
    } finally {
      setCancellingId(null);
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-48 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth?redirect=/dashboard" replace />;
  }

  const displayed = tab === "upcoming" ? upcoming : history;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-navy">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your upcoming court sessions and view past reservations.
          </p>
        </div>

        <Link
          to="/courts"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          New Booking
        </Link>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-2">
        <button
          onClick={() => setTab("upcoming")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            tab === "upcoming"
              ? "bg-navy text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Upcoming ({upcoming.length})
        </button>
        <button
          onClick={() => setTab("history")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            tab === "history"
              ? "bg-navy text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          History ({history.length})
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : displayed.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <p className="font-display text-lg font-semibold text-navy">
            {tab === "upcoming" ? "No upcoming bookings" : "No booking history yet"}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {tab === "upcoming"
              ? "Find a court and reserve your next game."
              : "Completed and cancelled bookings will appear here."}
          </p>
          {tab === "upcoming" && (
            <Link
              to="/courts"
              className="mt-4 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Browse Courts
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {displayed.map((booking) => (
            <div
              key={booking.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4">
                {booking.court && (
                  <img
                    src={booking.court.image_url}
                    alt={booking.court.name}
                    className="hidden h-20 w-28 shrink-0 rounded-lg object-cover sm:block"
                  />
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-navy">
                      {booking.court?.name ?? "Sports Court"}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        STATUS_STYLES[booking.status]
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  {booking.court?.location && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      {booking.court.location}
                    </p>
                  )}

                  <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-primary" />
                      {booking.booking_date}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-primary" />
                      {booking.time_slot}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                <span className="font-display text-lg font-extrabold text-navy">
                  ${booking.total_price.toFixed(2)}
                </span>

                {tab === "upcoming" && (
                  <button
                    onClick={() => handleCancel(booking.id)}
                    disabled={cancellingId === booking.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    {cancellingId === booking.id ? "Cancelling..." : "Cancel"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
