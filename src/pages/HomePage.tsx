import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarCheck, ShieldCheck, Zap, ArrowRight } from "lucide-react";
import { CourtCard } from "@/components/CourtCard";
import { fetchCourts } from "@/lib/api";
import { SPORTS, SPORT_IMAGES } from "@/lib/constants";
import type { Court } from "@/types";

export function HomePage() {
  const [featured, setFeatured] = useState<Court[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourts()
      .then((courts) => {
        setFeatured(courts.filter((c) => c.featured && c.is_active).slice(0, 4));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy text-navy-foreground">
        <img
          src="/courts/football.jpg"
          alt="Sports court under stadium lights"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-hero" />
        <div className="relative mx-auto max-w-6xl px-4 py-24 md:py-36">
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-primary">
            Play more, wait less
          </p>
          <h1 className="max-w-2xl font-display text-4xl font-extrabold leading-tight md:text-6xl">
            Book your court in under a minute.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-slate-200">
            Pick a sport, choose a time, and you&apos;re on. No calls, no double
            bookings.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/courts"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-base font-semibold text-white shadow-lg transition-all hover:scale-105 hover:bg-primary-hover"
            >
              Book Now
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              to="/auth"
              className="inline-flex items-center rounded-lg border border-white/25 bg-white/10 px-6 py-3.5 text-base font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Choose Your Sport */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-bold text-navy">
              Choose your sport
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Five popular sports ready for instant reservation.
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {SPORTS.map((sport) => (
            <Link
              key={sport}
              to={`/courts?sport=${encodeURIComponent(sport)}`}
              className="group relative aspect-[4/5] overflow-hidden rounded-xl bg-navy shadow-sm"
            >
              <img
                src={SPORT_IMAGES[sport]}
                alt={sport}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-hero opacity-80 transition-opacity group-hover:opacity-65" />
              <span className="absolute bottom-4 left-4 font-display text-lg font-bold text-white">
                {sport}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Courts */}
      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold text-navy">
                Featured courts
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Top-rated venues with live slot availability.
              </p>
            </div>
            <Link
              to="/courts"
              className="text-sm font-semibold text-accent-foreground hover:underline"
            >
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-72 animate-pulse rounded-xl bg-slate-200"
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((court) => (
                <CourtCard key={court.id} court={court} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Value Propositions */}
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:grid-cols-3">
        {[
          {
            icon: Zap,
            title: "Instant booking",
            desc: "See live availability and reserve your slot in a few clicks.",
          },
          {
            icon: ShieldCheck,
            title: "No double bookings",
            desc: "Every time slot is locked the moment you confirm.",
          },
          {
            icon: CalendarCheck,
            title: "Manage anytime",
            desc: "View upcoming games or cancel bookings from your dashboard.",
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="flex gap-4 rounded-xl border border-slate-100 bg-white p-5 shadow-sm"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-accent">
              <Icon className="h-6 w-6 text-accent-foreground" />
            </div>
            <div>
              <h3 className="font-display font-bold text-navy">{title}</h3>
              <p className="mt-1 text-sm text-slate-600">{desc}</p>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
