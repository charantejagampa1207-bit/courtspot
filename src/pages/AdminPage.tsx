import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import {
  Plus,
  Pencil,
  Trash2,
  ShieldAlert,
  Calendar,
  Building2,
  Clock,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  createCourt,
  deleteCourt,
  fetchAllBookings,
  fetchCourts,
  fetchUnavailableSlots,
  toggleBlockedSlot,
  updateBookingStatus,
  updateCourt,
  type CourtInput,
} from "@/lib/api";
import { SPORTS, SPORT_IMAGES, TIME_SLOTS } from "@/lib/constants";
import type {
  Booking,
  BookingStatus,
  Court,
  SportType,
  UnavailableSlot,
} from "@/types";

const EMPTY_COURT: CourtInput = {
  name: "",
  sport: "Badminton",
  location: "",
  price_per_hour: 25,
  image_url: SPORT_IMAGES.Badminton,
  description: "",
  is_active: true,
  featured: false,
};

export function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<"courts" | "bookings" | "availability">("courts");

  const [courts, setCourts] = useState<Court[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Court modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourt, setEditingCourt] = useState<Court | null>(null);
  const [form, setForm] = useState<CourtInput>(EMPTY_COURT);
  const [savingCourt, setSavingCourt] = useState(false);

  // Availability manager state
  const [availCourtId, setAvailCourtId] = useState("");
  const [availDate, setAvailDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [unavailable, setUnavailable] = useState<UnavailableSlot[]>([]);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [c, b] = await Promise.all([fetchCourts(), fetchAllBookings()]);
      setCourts(c);
      setBookings(b);
      if (c.length > 0 && !availCourtId) {
        setAvailCourtId(c[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === "admin") {
      loadData();
    }
  }, [user]);

  useEffect(() => {
    if (tab === "availability" && availCourtId && availDate) {
      fetchUnavailableSlots(availCourtId, availDate)
        .then(setUnavailable)
        .catch((err: Error) => setError(err.message));
    }
  }, [tab, availCourtId, availDate]);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-48 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth?redirect=/admin" replace />;
  }

  if (user.role !== "admin") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-600">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-navy">
          Admin Access Required
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Your account does not have administrator permissions.
        </p>
      </div>
    );
  }

  const openCreateModal = () => {
    setEditingCourt(null);
    setForm(EMPTY_COURT);
    setModalOpen(true);
  };

  const openEditModal = (court: Court) => {
    setEditingCourt(court);
    setForm({
      name: court.name,
      sport: court.sport,
      location: court.location,
      price_per_hour: court.price_per_hour,
      image_url: court.image_url,
      description: court.description,
      is_active: court.is_active,
      featured: court.featured,
    });
    setModalOpen(true);
  };

  const handleSaveCourt = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCourt(true);
    setError("");
    try {
      if (editingCourt) {
        const updated = await updateCourt(editingCourt.id, form);
        setCourts((prev) =>
          prev.map((c) => (c.id === updated.id ? updated : c))
        );
      } else {
        const created = await createCourt(form);
        setCourts((prev) => [created, ...prev]);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save court.");
    } finally {
      setSavingCourt(false);
    }
  };

  const handleDeleteCourt = async (id: string) => {
    if (!window.confirm("Delete this court? Existing bookings for it will also be removed.")) {
      return;
    }
    try {
      await deleteCourt(id);
      setCourts((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete court.");
    }
  };

  const handleToggleActive = async (court: Court) => {
    try {
      const updated = await updateCourt(court.id, { is_active: !court.is_active });
      setCourts((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update court.");
    }
  };

  const handleBookingStatus = async (bookingId: string, status: BookingStatus) => {
    try {
      await updateBookingStatus(bookingId, status);
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  const handleToggleSlotBlock = async (slot: string, isBlocked: boolean) => {
    if (!availCourtId) return;
    try {
      await toggleBlockedSlot(availCourtId, availDate, slot, isBlocked);
      const latest = await fetchUnavailableSlots(availCourtId, availDate);
      setUnavailable(latest);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update slot.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-navy">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage sports courts, pricing, slot availability, and customer bookings.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          Add Court
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          onClick={() => setTab("courts")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            tab === "courts"
              ? "bg-navy text-white"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          <Building2 className="h-4 w-4" />
          Courts ({courts.length})
        </button>
        <button
          onClick={() => setTab("bookings")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            tab === "bookings"
              ? "bg-navy text-white"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          <Calendar className="h-4 w-4" />
          All Bookings ({bookings.length})
        </button>
        <button
          onClick={() => setTab("availability")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
            tab === "availability"
              ? "bg-navy text-white"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          <Clock className="h-4 w-4" />
          Slot Availability
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8 h-64 animate-pulse rounded-2xl bg-slate-100" />
      ) : tab === "courts" ? (
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Court</th>
                <th className="px-4 py-3">Sport</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Price / hr</th>
                <th className="px-4 py-3">Availability</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courts.map((court) => (
                <tr key={court.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-semibold text-navy">
                    {court.name}
                    {court.featured && (
                      <span className="ml-2 rounded bg-accent px-1.5 py-0.5 text-[10px] font-bold text-accent-foreground">
                        Featured
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{court.sport}</td>
                  <td className="px-4 py-3 text-slate-600">{court.location}</td>
                  <td className="px-4 py-3 font-semibold text-navy">
                    ${court.price_per_hour}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleToggleActive(court)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                        court.is_active
                          ? "bg-accent text-accent-foreground hover:bg-emerald-200"
                          : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                      }`}
                    >
                      {court.is_active ? "Available" : "Unavailable"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(court)}
                        className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-navy"
                        title="Edit court"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCourt(court.id)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        title="Delete court"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : tab === "bookings" ? (
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Court</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Date &amp; Slot</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No bookings found.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-semibold text-navy">
                      {b.court?.name ?? b.court_id}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <div>{b.profile?.full_name || "Player"}</div>
                      <div className="text-xs text-slate-400">{b.profile?.email}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <div className="font-medium text-navy">{b.booking_date}</div>
                      <div className="text-xs text-slate-500">{b.time_slot}</div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-navy">
                      ${b.total_price.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label="Booking status"
                        value={b.status}
                        onChange={(e) =>
                          handleBookingStatus(b.id, e.target.value as BookingStatus)
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-navy focus:border-primary focus:outline-none"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500">
                Select Court
              </label>
              <select
                value={availCourtId}
                onChange={(e) => setAvailCourtId(e.target.value)}
                className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy"
              >
                {courts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.sport})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500">
                Select Date
              </label>
              <input
                type="date"
                value={availDate}
                onChange={(e) => setAvailDate(e.target.value)}
                className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-navy"
              />
            </div>
          </div>

          <p className="mt-5 text-xs text-slate-500">
            Click an open slot to block it for maintenance/events, or click a blocked
            slot to reopen it. Booked slots cannot be toggled here.
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {TIME_SLOTS.map((slot) => {
              const match = unavailable.find((u) => u.time_slot === slot);
              const isBooked = match?.reason === "booked";
              const isBlocked = match?.reason === "blocked";

              return (
                <button
                  key={slot}
                  type="button"
                  disabled={isBooked}
                  onClick={() => handleToggleSlotBlock(slot, isBlocked)}
                  className={`rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors ${
                    isBooked
                      ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                      : isBlocked
                      ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                      : "border-slate-200 bg-white text-navy hover:border-primary hover:bg-emerald-50"
                  }`}
                >
                  <div>{slot}</div>
                  <div className="mt-0.5 text-[10px] font-normal">
                    {isBooked ? "Booked" : isBlocked ? "Blocked (click to open)" : "Open"}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Add / Edit Court Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="font-display text-xl font-bold text-navy">
                {editingCourt ? "Edit Court" : "Add New Court"}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCourt} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-navy">
                  Court Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Emerald Smash Court 2"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-navy">Sport</label>
                  <select
                    value={form.sport}
                    onChange={(e) => {
                      const sport = e.target.value as SportType;
                      setForm({
                        ...form,
                        sport,
                        image_url: SPORT_IMAGES[sport],
                      });
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none"
                  >
                    {SPORTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-navy">
                    Price / Hour ($)
                  </label>
                  <input
                    type="number"
                    min={1}
                    step="0.5"
                    required
                    value={form.price_per_hour}
                    onChange={(e) =>
                      setForm({ ...form, price_per_hour: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-navy">
                  Location
                </label>
                <input
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="e.g., Downtown Sports Hub"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-navy">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Surface type, lighting, amenities..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-6">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-navy">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) =>
                      setForm({ ...form, is_active: e.target.checked })
                    }
                    className="h-4 w-4 accent-primary"
                  />
                  Available for booking
                </label>

                <label className="flex cursor-pointer items-center gap-2 text-sm text-navy">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm({ ...form, featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-primary"
                  />
                  Featured on Home
                </label>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCourt}
                  className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
                >
                  {savingCourt
                    ? "Saving..."
                    : editingCourt
                    ? "Save Changes"
                    : "Create Court"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
