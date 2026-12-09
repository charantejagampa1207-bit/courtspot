import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, Trophy, LogOut, Shield, Calendar } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    setOpen(false);
    navigate("/");
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? "text-primary" : "text-slate-300 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy text-white">

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
            <Trophy className="h-5 w-5" />
          </span>
          <span>
            Court<span className="text-primary">Spot</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/courts" className={navLinkClass}>
            Courts
          </NavLink>
          {user && (
            <NavLink to="/dashboard" className={navLinkClass}>
              My Bookings
            </NavLink>
          )}
          {user?.role === "admin" && (
            <NavLink to="/admin" className={navLinkClass}>
              <span className="inline-flex items-center gap-1">
                <Shield className="h-3.5 w-3.5" />
                Admin
              </span>
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-sm text-slate-300">
                Hi, <strong className="text-white">{user.full_name}</strong>
              </span>
              <button
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/auth"
                className="text-sm font-medium text-slate-300 transition-colors hover:text-white"
              >
                Sign In
              </Link>
              <Link
                to="/courts"
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                Book Now
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg p-2 text-slate-200 hover:bg-white/10 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {open && (
        <div className="border-t border-white/10 bg-navy-light px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/" end className={navLinkClass} onClick={() => setOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/courts" className={navLinkClass} onClick={() => setOpen(false)}>
              Courts
            </NavLink>
            {user && (
              <NavLink
                to="/dashboard"
                className={navLinkClass}
                onClick={() => setOpen(false)}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" /> My Bookings
                </span>
              </NavLink>
            )}
            {user?.role === "admin" && (
              <NavLink
                to="/admin"
                className={navLinkClass}
                onClick={() => setOpen(false)}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Shield className="h-4 w-4" /> Admin Dashboard
                </span>
              </NavLink>
            )}
            <div className="mt-2 border-t border-white/10 pt-3">
              {user ? (
                <button
                  onClick={handleSignOut}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out ({user.full_name})
                </button>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    to="/auth"
                    onClick={() => setOpen(false)}
                    className="rounded-lg border border-white/15 px-4 py-2 text-center text-sm font-medium text-white hover:bg-white/10"
                  >
                    Sign In / Register
                  </Link>
                  <Link
                    to="/courts"
                    onClick={() => setOpen(false)}
                    className="rounded-lg bg-primary px-4 py-2 text-center text-sm font-semibold text-white hover:bg-primary-hover"
                  >
                    Book Now
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
