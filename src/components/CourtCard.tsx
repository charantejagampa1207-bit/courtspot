import { Link } from "react-router-dom";
import { MapPin, ArrowRight } from "lucide-react";
import type { Court } from "@/types";

export function CourtCard({ court }: { court: Court }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <img
          src={court.image_url}
          alt={court.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-navy/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          {court.sport}
        </span>
        <span
          className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${
            court.is_active
              ? "bg-primary/90 text-white"
              : "bg-slate-800/85 text-slate-200"
          }`}
        >
          {court.is_active ? "Available" : "Unavailable"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold text-navy">{court.name}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
          <MapPin className="h-4 w-4 shrink-0 text-primary" />
          <span className="truncate">{court.location}</span>
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 mt-4">
          <div>
            <span className="font-display text-xl font-extrabold text-navy">
              ${court.price_per_hour}
            </span>
            <span className="text-xs font-medium text-slate-500"> / hr</span>
          </div>

          {court.is_active ? (
            <Link
              to={`/book/${court.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              Book Now
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <span className="inline-flex cursor-not-allowed items-center rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-400">
              Unavailable
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
