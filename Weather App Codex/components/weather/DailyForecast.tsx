"use client";

import { Droplet } from "lucide-react";

import { formatTemperature } from "@/lib/time/format";
import type { DailySummary } from "@/lib/weather/types";
import type { DisplayUnits } from "@/stores/weather-ui-store";

import { WeatherIcon } from "../ui/WeatherIcon";

function dateFromKey(date: string): Date {
  return new Date(`${date}T12:00:00Z`);
}

export function DailyForecast({
  days,
  timezone,
  selectedTimeMs,
  units,
  onSelectTime,
}: {
  days: DailySummary[];
  timezone: string;
  selectedTimeMs: number;
  units: DisplayUnits;
  onSelectTime: (timeMs: number) => void;
}) {
  const selectedDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(selectedTimeMs);

  return (
    <section className="forecast-section">
      <div className="section-heading-row">
        <div>
          <span className="section-eyebrow">Outlook</span>
          <h2>Seven days ahead</h2>
        </div>
        <span className="forecast-note">Select a day to explore</span>
      </div>
      <div className="daily-forecast" aria-label="Seven day forecast">
        {days.map((day, index) => {
          const date = dateFromKey(day.date);
          const active = day.date === selectedDate;
          const dayLabel = index === 0
            ? "Today"
            : new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }).format(date);
          return (
            <button
              type="button"
              className={`day-card${active ? " active" : ""}`}
              key={day.date}
              onClick={() => onSelectTime((day.sunriseMs + day.sunsetMs) / 2)}
              aria-pressed={active}
            >
              <span className="day-name">{dayLabel}</span>
              <span className="day-date">
                {new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(date)}
              </span>
              <span className="day-icon"><WeatherIcon code={day.weatherCode} size={26} /></span>
              <span className="day-temperatures">
                <strong>{formatTemperature(day.temperatureMaxC, units)}</strong>
                <small>{formatTemperature(day.temperatureMinC, units)}</small>
              </span>
              <span className="day-rain">
                <Droplet aria-hidden="true" size={12} />
                {Math.round(day.precipitationProbabilityMaxPct)}%
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
