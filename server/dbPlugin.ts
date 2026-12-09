import fs from "node:fs";
import path from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin } from "vite";

interface DbUser {
  id: string;
  email: string;
  full_name: string;
  role: "user" | "admin";
  password: string;
}

interface DbCourt {
  id: string;
  name: string;
  sport: "Badminton" | "Basketball" | "Football" | "Tennis" | "Volleyball";
  location: string;
  price_per_hour: number;
  image_url: string;
  description: string;
  is_active: boolean;
  featured: boolean;
  created_at: string;
}

interface DbBooking {
  id: string;
  court_id: string;
  user_id: string;
  booking_date: string;
  time_slot: string;
  total_price: number;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  created_at: string;
}

interface DbBlockedSlot {
  court_id: string;
  blocked_date: string;
  time_slot: string;
}

interface Database {
  users: DbUser[];
  courts: DbCourt[];
  bookings: DbBooking[];
  blockedSlots: DbBlockedSlot[];
}

const DB_PATH = path.resolve(process.cwd(), "data", "db.json");

function createSeedDatabase(): Database {
  const now = new Date().toISOString();
  const today = now.split("T")[0];

  return {
    users: [
      {
        id: "user-1",
        email: "player@courtspot.app",
        full_name: "Alex Morgan",
        role: "user",
        password: "password123",
      },
      {
        id: "admin-1",
        email: "admin@courtspot.app",
        full_name: "CourtSpot Admin",
        role: "admin",
        password: "admin123",
      },
    ],
    courts: [
      {
        id: "court-badminton-1",
        name: "Emerald Smash Court 1",
        sport: "Badminton",
        location: "Downtown Sports Hub",
        price_per_hour: 22,
        image_url: "/courts/badminton.jpg",
        description: "BWF-grade synthetic mat with anti-glare LED overhead lighting.",
        is_active: true,
        featured: true,
        created_at: now,
      },
      {
        id: "court-basketball-1",
        name: "Apex Hardwood Arena",
        sport: "Basketball",
        location: "Westside Athletic Center",
        price_per_hour: 45,
        image_url: "/courts/basketball.jpg",
        description: "Full-size maple hardwood court with glass backboards and digital scoreboard.",
        is_active: true,
        featured: true,
        created_at: now,
      },
      {
        id: "court-football-1",
        name: "Greenfield 5v5 Turf",
        sport: "Football",
        location: "North Park Complex",
        price_per_hour: 60,
        image_url: "/courts/football.jpg",
        description: "FIFA-quality artificial turf pitch with floodlights for evening matches.",
        is_active: true,
        featured: true,
        created_at: now,
      },
      {
        id: "court-tennis-1",
        name: "Grand Slam Hardcourt",
        sport: "Tennis",
        location: "Riverside Tennis Club",
        price_per_hour: 35,
        image_url: "/courts/tennis.jpg",
        description: "Pro-grade cushioned acrylic hardcourt with windbreaks and seating.",
        is_active: true,
        featured: true,
        created_at: now,
      },
      {
        id: "court-volleyball-1",
        name: "Skyline Indoor Court",
        sport: "Volleyball",
        location: "Eastgate Recreation Hall",
        price_per_hour: 30,
        image_url: "/courts/volleyball.jpg",
        description: "High-ceiling indoor court with competition net system and sprung flooring.",
        is_active: true,
        featured: false,
        created_at: now,
      },
      {
        id: "court-badminton-2",
        name: "Shuttle Pro Court B",
        sport: "Badminton",
        location: "Downtown Sports Hub",
        price_per_hour: 20,
        image_url: "/courts/badminton.jpg",
        description: "Air-conditioned indoor badminton court ideal for singles or doubles.",
        is_active: true,
        featured: false,
        created_at: now,
      },
    ],
    bookings: [
      {
        id: "booking-1",
        court_id: "court-badminton-1",
        user_id: "user-1",
        booking_date: today,
        time_slot: "18:00 - 19:00",
        total_price: 22,
        status: "confirmed",
        created_at: now,
      },
    ],
    blockedSlots: [],
  };
}

function readDb(): Database {
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    const seed = createSeedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), "utf-8");
    return seed;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) as Database;
}

function writeDb(db: Database) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

function sendJson(res: ServerResponse, status: number, data: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(data));
}

async function readBody<T>(req: IncomingMessage): Promise<T> {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", () => {
      try {
        resolve((raw ? JSON.parse(raw) : {}) as T);
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

export function localFileDbPlugin(): Plugin {
  return {
    name: "local-file-db-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith("/api/")) {
          return next();
        }

        const url = new URL(req.url, "http://localhost");
        const pathname = url.pathname;
        const method = req.method || "GET";

        try {
          const db = readDb();

          // Auth: Login
          if (pathname === "/api/auth/login" && method === "POST") {
            const { email, password } = await readBody<{
              email: string;
              password: string;
            }>(req);
            const cleanEmail = (email || "").trim().toLowerCase();
            const user = db.users.find(
              (u) => u.email.toLowerCase() === cleanEmail && u.password === password
            );
            if (!user) {
              return sendJson(res, 401, { error: "Invalid email or password." });
            }
            const { password: _, ...profile } = user;
            return sendJson(res, 200, { profile });
          }

          // Auth: Register
          if (pathname === "/api/auth/register" && method === "POST") {
            const { fullName, email, password } = await readBody<{
              fullName: string;
              email: string;
              password: string;
            }>(req);
            const cleanName = (fullName || "").trim();
            const cleanEmail = (email || "").trim().toLowerCase();
            if (!cleanName || !cleanEmail.includes("@") || (password || "").length < 6) {
              return sendJson(res, 400, {
                error: "Name, valid email, and password (min 6 chars) are required.",
              });
            }
            if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
              return sendJson(res, 409, {
                error: "An account with this email already exists.",
              });
            }
            const newUser: DbUser = {
              id: `user-${Date.now()}`,
              email: cleanEmail,
              full_name: cleanName,
              role: "user",
              password,
            };
            db.users.push(newUser);
            writeDb(db);
            const { password: _, ...profile } = newUser;
            return sendJson(res, 201, { profile });
          }

          // Courts: List or Create
          if (pathname === "/api/courts" && method === "GET") {
            return sendJson(res, 200, db.courts);
          }

          if (pathname === "/api/courts" && method === "POST") {
            const body = await readBody<Omit<DbCourt, "id" | "created_at">>(req);
            if (!body.name?.trim() || !body.location?.trim() || body.price_per_hour <= 0) {
              return sendJson(res, 400, { error: "Invalid court details." });
            }
            const created: DbCourt = {
              ...body,
              id: `court-${Date.now()}`,
              created_at: new Date().toISOString(),
            };
            db.courts.unshift(created);
            writeDb(db);
            return sendJson(res, 201, created);
          }

          // Courts: Get, Update, Delete by ID
          if (pathname.startsWith("/api/courts/")) {
            const id = pathname.replace("/api/courts/", "");
            const idx = db.courts.findIndex((c) => c.id === id);

            if (method === "GET") {
              if (idx === -1) return sendJson(res, 404, { error: "Court not found." });
              return sendJson(res, 200, db.courts[idx]);
            }

            if (method === "PATCH") {
              if (idx === -1) return sendJson(res, 404, { error: "Court not found." });
              const updates = await readBody<Partial<DbCourt>>(req);
              db.courts[idx] = { ...db.courts[idx], ...updates };
              writeDb(db);
              return sendJson(res, 200, db.courts[idx]);
            }

            if (method === "DELETE") {
              if (idx === -1) return sendJson(res, 404, { error: "Court not found." });
              db.courts.splice(idx, 1);
              db.bookings = db.bookings.filter((b) => b.court_id !== id);
              db.blockedSlots = db.blockedSlots.filter((s) => s.court_id !== id);
              writeDb(db);
              return sendJson(res, 200, { ok: true });
            }
          }

          // Slots: Unavailable for court + date
          if (pathname === "/api/slots" && method === "GET") {
            const courtId = url.searchParams.get("courtId");
            const date = url.searchParams.get("date");
            if (!courtId || !date) {
              return sendJson(res, 400, { error: "courtId and date are required." });
            }
            const booked = db.bookings
              .filter(
                (b) =>
                  b.court_id === courtId &&
                  b.booking_date === date &&
                  b.status !== "cancelled"
              )
              .map((b) => ({ time_slot: b.time_slot, reason: "booked" }));

            const blocked = db.blockedSlots
              .filter((s) => s.court_id === courtId && s.blocked_date === date)
              .map((s) => ({ time_slot: s.time_slot, reason: "blocked" }));

            return sendJson(res, 200, [...booked, ...blocked]);
          }

          // Slots: Toggle blocked slot
          if (pathname === "/api/slots/toggle" && method === "POST") {
            const { courtId, date, timeSlot, currentlyBlocked } = await readBody<{
              courtId: string;
              date: string;
              timeSlot: string;
              currentlyBlocked: boolean;
            }>(req);

            if (currentlyBlocked) {
              db.blockedSlots = db.blockedSlots.filter(
                (s) =>
                  !(
                    s.court_id === courtId &&
                    s.blocked_date === date &&
                    s.time_slot === timeSlot
                  )
              );
            } else {
              db.blockedSlots.push({
                court_id: courtId,
                blocked_date: date,
                time_slot: timeSlot,
              });
            }
            writeDb(db);
            return sendJson(res, 200, { ok: true });
          }

          // Bookings: List (optionally filtered by userId)
          if (pathname === "/api/bookings" && method === "GET") {
            const userId = url.searchParams.get("userId");
            const courtMap = new Map(db.courts.map((c) => [c.id, c]));
            const userMap = new Map(db.users.map((u) => [u.id, u]));

            const rows = (
              userId ? db.bookings.filter((b) => b.user_id === userId) : db.bookings
            )
              .map((b) => {
                const u = userMap.get(b.user_id);
                return {
                  ...b,
                  court: courtMap.get(b.court_id),
                  profile: u ? { email: u.email, full_name: u.full_name } : undefined,
                };
              })
              .sort((a, b) => b.booking_date.localeCompare(a.booking_date));

            return sendJson(res, 200, rows);
          }

          // Bookings: Create (with atomic double-booking check)
          if (pathname === "/api/bookings" && method === "POST") {
            const { courtId, userId, date, timeSlots } = await readBody<{
              courtId: string;
              userId: string;
              date: string;
              timeSlots: string[];
            }>(req);

            const court = db.courts.find((c) => c.id === courtId);
            if (!court) return sendJson(res, 404, { error: "Court not found." });
            if (!court.is_active) {
              return sendJson(res, 400, {
                error: "This court is currently unavailable for booking.",
              });
            }
            if (!date || !Array.isArray(timeSlots) || timeSlots.length === 0) {
              return sendJson(res, 400, {
                error: "Date and at least one time slot are required.",
              });
            }

            const taken = new Set([
              ...db.bookings
                .filter(
                  (b) =>
                    b.court_id === courtId &&
                    b.booking_date === date &&
                    b.status !== "cancelled"
                )
                .map((b) => b.time_slot),
              ...db.blockedSlots
                .filter((s) => s.court_id === courtId && s.blocked_date === date)
                .map((s) => s.time_slot),
            ]);

            const conflict = timeSlots.find((s) => taken.has(s));
            if (conflict) {
              return sendJson(res, 409, {
                error: `Slot ${conflict} is no longer available. Please choose another.`,
              });
            }

            const created: DbBooking[] = timeSlots.map((slot, index) => ({
              id: `booking-${Date.now()}-${index}`,
              court_id: courtId,
              user_id: userId,
              booking_date: date,
              time_slot: slot,
              total_price: court.price_per_hour,
              status: "confirmed",
              created_at: new Date().toISOString(),
            }));

            db.bookings.unshift(...created);
            writeDb(db);
            return sendJson(res, 201, created);
          }

          // Bookings: Update status
          if (pathname.startsWith("/api/bookings/") && method === "PATCH") {
            const id = pathname.replace("/api/bookings/", "");
            const { status } = await readBody<{ status: DbBooking["status"] }>(req);
            const idx = db.bookings.findIndex((b) => b.id === id);
            if (idx === -1) {
              return sendJson(res, 404, { error: "Booking not found." });
            }
            db.bookings[idx] = { ...db.bookings[idx], status };
            writeDb(db);
            return sendJson(res, 200, db.bookings[idx]);
          }

          return sendJson(res, 404, { error: "API route not found." });
        } catch (err) {
          return sendJson(res, 500, {
            error: err instanceof Error ? err.message : "Internal server error",
          });
        }
      });
    },
  };
}
