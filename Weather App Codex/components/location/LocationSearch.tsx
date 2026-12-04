"use client";

import { MapPin, Search } from "lucide-react";
import { useEffect, useState } from "react";

import type { LocationChoice } from "@/lib/location/types";

type SearchResult = Omit<LocationChoice, "source"> & { id: string };

export function LocationSearch({
  onSelectLocation,
}: {
  onSelectLocation: (location: LocationChoice) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (query.trim().length < 3) {
      setResults([]);
      setMessage("");
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setMessage("");
      try {
        const response = await fetch(`/api/geocode/search?q=${encodeURIComponent(query.trim())}`, {
          signal: controller.signal,
        });
        const body = await response.json() as { results?: SearchResult[]; error?: string };
        if (!response.ok) throw new Error(body.error ?? "Search failed");
        setResults(body.results ?? []);
        if ((body.results ?? []).length === 0) setMessage("No matching places found");
      } catch (error) {
        if ((error as Error).name !== "AbortError") setMessage("Location search is unavailable");
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <div className="location-search">
      <label className="search-field">
        <Search aria-hidden="true" size={18} />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search city or postcode"
          aria-label="Search city or postcode"
          autoComplete="off"
        />
        {loading ? <span className="search-loading">Searching</span> : null}
      </label>
      {results.length > 0 ? (
        <ul className="search-results" aria-label="Location results">
          {results.map((result) => (
            <li key={result.id}>
              <button
                type="button"
                onClick={() => onSelectLocation({ ...result, source: "search" })}
              >
                <MapPin aria-hidden="true" size={17} />
                <span>
                  <strong>{result.label}</strong>
                  <small>{result.country}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {message ? <p className="search-message" role="status">{message}</p> : null}
    </div>
  );
}
