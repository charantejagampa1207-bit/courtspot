# CourtSpot — Sports Court Booking Website

A clean, modern, responsive **Sports Court Booking** web application built with **React**, **Tailwind CSS**, and a **local JSON file database (`data/db.json`)**.

## Features

- **Home Page**: Hero banner with "Book Now" CTA, 5 sports showcase (Badminton, Basketball, Football, Tennis, Volleyball), and featured courts.
- **Court Listing (`/courts`)**: Responsive court cards with sport type, price-per-hour, availability, and search filters.
- **Booking System (`/book/:courtId`)**: Date picker, live slot availability, multi-slot selection, automatic total cost calculation, and double-booking prevention.
- **User Dashboard (`/dashboard`)**: Upcoming bookings, booking history, and 1-click booking cancellation.
- **Admin Dashboard (`/admin`)**: Add, edit, and delete courts; toggle court availability and pricing; manage all customer bookings and statuses; block/unblock individual time slots.
- **Authentication (`/auth`)**: Email/password registration and sign-in with separate `user` and `admin` roles.

## Quick Start

```bash
npm install
npm run dev
```

All users, courts, bookings, and blocked slots are stored locally in `data/db.json` (auto-created with seed data on first run).

### Default Test Accounts
- **Player**: `player@courtspot.app` / `password123`
- **Admin**: `admin@courtspot.app` / `admin123`
