import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  AlertCircle,
} from "lucide-react";
import {
  createBookings,
  fetchCourtById,
  fetchUnavailableSlots,
} from "@/lib/api";
import { TIME_SLOTS } from "@/lib/constants";
import { useAuth } from "@/context/AuthContext";
import type { Court, UnavailableSlot } from "@/types";

function getTodayStr() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60_000);
  return local.toISOString().split("T")[0];
}

function isPastSlotToday(dateStr: string, slot: string) {
  if (dateStr !== getTodayStr()) return false;
  const startHour = Number(slot.slice(0, 2));
  const currentHour = new Date().getHours();
  return startHour <= currentHour;
}

export function BookingPage() {
  const { courtId } = useParams<{ courtId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [court, setCourt] = useState<Court | null>(null);
  const [loadingCourt, setLoadingCourt] = useState(true);

  const [date, setDate] = useState(getTodayStr());
  const [unavailable, setUnavailable] = useState<UnavailableSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (!courtId) return;
    setLoadingCourt(true);
    fetchCourtById(courtId)
      .then(setCourt)
      .finally(() => setLoadingCourt(false));
  }, [courtId]);

  useEffect(() => {
    if (!courtId) return;
    setLoadingSlots(true);
    setSelectedSlots([]);
    setError("");
    fetchUnavailableSlots(courtId, date)
      .then(setUnavailable)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoadingSlots(false));
  }, [courtId, date]);

  const unavailableMap = useMemo(() => {
    return new Map(unavailable.map((s) => [s.time_slot, s.reason]));
  }, [unavailable]);

  const toggleSlot = (slot: string) => {
    setError("");
    setSelectedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot].sort()
    );
  };

  const totalCost = court ? selectedSlots.length * court.price_per_hour : 0;

  const handleConfirm = async () => {
    if (!court) return;
    if (!user) {
      navigate(`/auth?redirect=/book/${court.id}`);
      return;
    }
    if (selectedSlots.length === 0) {
      setError("Please select at least one available time slot.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await createBookings({
        court,
        userId: user.id,
        date,
        timeSlots: selectedSlots,
      });
      setConfirmed(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create booking.");
      // Refresh slots in case someone else just booked
      const latest = await fetchUnavailableSlots(court.id, date);
      setUnavailable(latest);
      setSelectedSlots((prev) =>
        prev.filter((s) => !latest.some((u) => u.time_slot === s))
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingCourt) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (!court) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-navy">Court not found</h1>
        <Link
          to="/courts"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Courts
        </Link>
      </div>
    );
  }

  if (confirmed) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent">
            <CheckCircle2 className="h-8 w-8 text-accent-foreground" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-navy">
            Booking Confirmed!
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Your court is reserved for{" "}
            <strong className="text-navy">{court.name}</strong> on{" "}
            <strong className="text-navy">{date}</strong>.
          </p>

          <div className="mt-6 rounded-xl bg-slate-50 p-4 text-left text-sm">
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Time slots</span>
              <span className="font-semibold text-navy">
                {selectedSlots.join(", ")}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 mt-2">
              <span className="text-slate-500">Total paid</span>
              <span className="font-display text-lg font-extrabold text-primary">
                ${totalCost.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              to="/dashboard"
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              View My Bookings
            </Link>
            <Link
              to="/courts"
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Book Another Court
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link
        to="/courts"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to courts
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        {/* Court Info */}
        <div className="lg:col-span-1">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <img
              src={court.image_url}
              alt={court.name}
              className="aspect-[16/10] w-full object-cover"
            />
            <div className="p-5">
              <span className="inline-block rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                {court.sport}
              </span>
              <h1 className="mt-3 font-display text-2xl font-bold text-navy">
                {court.name}
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                <MapPin className="h-4 w-4 text-primary" />
                {court.location}
              </p>
              {court.description && (
                <p className="mt-3 text-sm text-slate-600">{court.description}</p>
              )}
              <div className="mt-4 border-t border-slate-100 pt-4">
                <span className="font-display text-2xl font-extrabold text-navy">
                  ${court.price_per_hour}
                </span>
                <span className="text-sm text-slate-500"> / hour</span>
              </div>
            </div>
          </div>
        </div>

        {/* Date & Time Slot Selector */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-display text-xl font-bold text-navy">
              Select Date &amp; Time Slots
            </h2>

            {!court.is_active && (
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                <AlertCircle className="h-4 w-4 shrink-0" />
                This court is currently marked unavailable by the admin.
              </div>
            )}

            <div className="mt-5">
              <label
                htmlFor="booking-date"
                className="flex items-center gap-2 text-sm font-semibold text-navy"
              >
                <Calendar className="h-4 w-4 text-primary" />
                Booking Date
              </label>
              <input
                id="booking-date"
                type="date"
                min={getTodayStr()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-2 w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2 text-sm text-navy focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-semibold text-navy">
                  <Clock className="h-4 w-4 text-primary" />
                  Available Time Slots
                </span>
                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-primary" /> Selected
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full border border-slate-300 bg-white" /> Available
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-200" /> Booked / Past
                  </span>
                </div>
              </div>

              {loadingSlots ? (
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <div
                      key={n}
                      className="h-11 animate-pulse rounded-lg bg-slate-100"
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {TIME_SLOTS.map((slot) => {
                    const reason = unavailableMap.get(slot);
                    const past = isPastSlotToday(date, slot);
                    const disabled = !court.is_active || Boolean(reason) || past;
                    const selected = selectedSlots.includes(slot);

                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={disabled}
                        onClick={() => toggleSlot(slot)}
                        className={`rounded-lg border px-3 py-2.5 text-xs font-semibold transition-all ${
                          disabled
                            ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through"
                            : selected
                            ? "border-primary bg-primary text-white shadow-sm"
                            : "border-slate-200 bg-white text-navy hover:border-primary hover:bg-emerald-50"
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {error && (
              <div className="mt-5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            {/* Booking Summary */}
            <div className="mt-8 flex flex-col justify-between gap-4 rounded-xl bg-slate-50 p-5 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Total Cost ({selectedSlots.length}{" "}
                  {selectedSlots.length === 1 ? "hour" : "hours"})
                </p>
                <p className="font-display text-2xl font-extrabold text-navy">
                  ${totalCost.toFixed(2)}
                </p>
              </div>

              <button
                type="button"
                disabled={submitting || !court.is_active || selectedSlots.length === 0}
                onClick={handleConfirm}
                className="rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting
                  ? "Confirming..."
                  : user
                  ? "Confirm Booking"
                  : "Sign In to Confirm"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
