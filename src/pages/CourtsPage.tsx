import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal } from "lucide-react";
import { CourtCard } from "@/components/CourtCard";
import { fetchCourts } from "@/lib/api";
import { SPORTS } from "@/lib/constants";
import type { Court } from "@/types";

export function CourtsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSport = searchParams.get("sport") || "All";

  const [courts, setCourts] = useState<Court[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [sportFilter, setSportFilter] = useState<string>(initialSport);
  const [maxPrice, setMaxPrice] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  useEffect(() => {
    const paramSport = searchParams.get("sport");
    if (paramSport) setSportFilter(paramSport);
  }, [searchParams]);

  useEffect(() => {
    fetchCourts()
      .then(setCourts)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSportChange = (sport: string) => {
    setSportFilter(sport);
    if (sport === "All") {
      searchParams.delete("sport");
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ sport }, { replace: true });
    }
  };

  const filteredCourts = useMemo(() => {
    return courts.filter((court) => {
      if (sportFilter !== "All" && court.sport !== sportFilter) return false;
      if (maxPrice !== "all" && court.price_per_hour > Number(maxPrice)) return false;
      if (onlyAvailable && !court.is_active) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          court.name.toLowerCase().includes(q) ||
          court.location.toLowerCase().includes(q) ||
          court.sport.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [courts, sportFilter, maxPrice, onlyAvailable, searchQuery]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-navy">
            Available Courts
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Filter by sport or price per hour and book your slot instantly.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search court or location..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {["All", ...SPORTS].map((sport) => {
            const active = sportFilter === sport;
            return (
              <button
                key={sport}
                onClick={() => handleSportChange(sport)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-navy text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {sport}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-slate-500" />
            <select
              aria-label="Filter by maximum price"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-primary focus:outline-none"
            >
              <option value="all">Any price</option>
              <option value="25">Up to $25 / hr</option>
              <option value="35">Up to $35 / hr</option>
              <option value="50">Up to $50 / hr</option>
            </select>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-primary"
            />
            Available only
          </label>
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="h-80 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : filteredCourts.length === 0 ? (
        <div className="mt-12 rounded-xl border border-dashed border-slate-300 p-12 text-center">
          <p className="font-display text-lg font-semibold text-navy">
            No courts match your filters
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your sport or price filters to see more options.
          </p>
          <button
            onClick={() => {
              handleSportChange("All");
              setMaxPrice("all");
              setSearchQuery("");
              setOnlyAvailable(false);
            }}
            className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourts.map((court) => (
            <CourtCard key={court.id} court={court} />
          ))}
        </div>
      )}
    </div>
  );
}
