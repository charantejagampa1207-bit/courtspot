export type SportType =
  | "Badminton"
  | "Basketball"
  | "Football"
  | "Tennis"
  | "Volleyball";

export type UserRole = "user" | "admin";

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
}

export interface Court {
  id: string;
  name: string;
  sport: SportType;
  location: string;
  price_per_hour: number;
  image_url: string;
  description: string;
  is_active: boolean;
  featured: boolean;
  created_at?: string;
}

export interface Booking {
  id: string;
  court_id: string;
  user_id: string;
  booking_date: string; // YYYY-MM-DD
  time_slot: string; // e.g. "09:00 - 10:00"
  total_price: number;
  status: BookingStatus;
  created_at: string;
  court?: Court;
  profile?: {
    email: string;
    full_name: string;
  };
}

export interface UnavailableSlot {
  time_slot: string;
  reason: "booked" | "blocked";
}
