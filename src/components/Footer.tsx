import { Link } from "react-router-dom";
import { Trophy } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-navy text-slate-300">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold text-white">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-white">
            <Trophy className="h-4 w-4" />
          </span>
          <span>
            Court<span className="text-primary">Spot</span>
          </span>
        </Link>

        <div className="flex items-center gap-6 text-sm">
          <Link to="/" className="hover:text-white">
            Home
          </Link>
          <Link to="/courts" className="hover:text-white">
            Courts
          </Link>
          <Link to="/dashboard" className="hover:text-white">
            My Bookings
          </Link>
        </div>

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} CourtSpot. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
