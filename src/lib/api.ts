import type {
  Booking,
  BookingStatus,
  Court,
  Profile,
  SportType,
  UnavailableSlot,
} from "@/types";

const SESSION_KEY = "courtspot_session";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Request failed.");
  }
  return data as T;
}

// ---------------------------------------------------------------------------
// Auth API
// ---------------------------------------------------------------------------
export async function getCurrentProfile(): Promise<Profile | null> {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Profile) : null;
  } catch {
    return null;
  }
}

export async function signInWithEmail(email: string, password: string): Promise<Profile> {
  const { profile } = await request<{ profile: Profile }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  localStorage.setItem(SESSION_KEY, JSON.stringify(profile));
  return profile;
}

export async function signUpWithEmail(
  fullName: string,
  email: string,
  password: string
): Promise<{ profile: Profile | null; needsEmailConfirmation: boolean }> {
  const { profile } = await request<{ profile: Profile }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ fullName, email, password }),
  });
  localStorage.setItem(SESSION_KEY, JSON.stringify(profile));
  return { profile, needsEmailConfirmation: false };
}

export async function signOutUser(): Promise<void> {
  localStorage.removeItem(SESSION_KEY);
}

// ---------------------------------------------------------------------------
// Courts API
// ---------------------------------------------------------------------------
export async function fetchCourts(): Promise<Court[]> {
  return request<Court[]>("/api/courts");
}

export async function fetchCourtById(id: string): Promise<Court | null> {
  try {
    return await request<Court>(`/api/courts/${id}`);
  } catch {
    return null;
  }
}

export interface CourtInput {
  name: string;
  sport: SportType;
  location: string;
  price_per_hour: number;
  image_url: string;
  description: string;
  is_active: boolean;
  featured: boolean;
}

export async function createCourt(input: CourtInput): Promise<Court> {
  return request<Court>("/api/courts", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateCourt(id: string, updates: Partial<CourtInput>): Promise<Court> {
  return request<Court>(`/api/courts/${id}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  });
}

export async function deleteCourt(id: string): Promise<void> {
  await request<{ ok: boolean }>(`/api/courts/${id}`, {
    method: "DELETE",
  });
}

// ---------------------------------------------------------------------------
// Availability & Bookings API
// ---------------------------------------------------------------------------
export async function fetchUnavailableSlots(
  courtId: string,
  date: string
): Promise<UnavailableSlot[]> {
  return request<UnavailableSlot[]>(
    `/api/slots?courtId=${encodeURIComponent(courtId)}&date=${encodeURIComponent(date)}`
  );
}

export async function toggleBlockedSlot(
  courtId: string,
  date: string,
  timeSlot: string,
  currentlyBlocked: boolean
): Promise<void> {
  await request<{ ok: boolean }>("/api/slots/toggle", {
    method: "POST",
    body: JSON.stringify({ courtId, date, timeSlot, currentlyBlocked }),
  });
}

export async function createBookings(params: {
  court: Court;
  userId: string;
  date: string;
  timeSlots: string[];
}): Promise<Booking[]> {
  return request<Booking[]>("/api/bookings", {
    method: "POST",
    body: JSON.stringify({
      courtId: params.court.id,
      userId: params.userId,
      date: params.date,
      timeSlots: params.timeSlots,
    }),
  });
}

export async function fetchUserBookings(userId: string): Promise<Booking[]> {
  return request<Booking[]>(
    `/api/bookings?userId=${encodeURIComponent(userId)}`
  );
}

export async function fetchAllBookings(): Promise<Booking[]> {
  return request<Booking[]>("/api/bookings");
}

export async function updateBookingStatus(
  bookingId: string,
  status: BookingStatus
): Promise<void> {
  await request<Booking>(`/api/bookings/${bookingId}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}
