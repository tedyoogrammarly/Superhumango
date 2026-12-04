"use client";

import { useAppStore } from "@/store/useAppStore";
import { dayIndexOf, HOUR_MS } from "@/lib/timeline";
import { describeCode } from "@/lib/weather/codes";
import { formatDay, formatTemp } from "@/lib/units";

export default function ForecastStrip() {
  const timeline = useAppStore((s) => s.timeline);
  const currentTime = useAppStore((s) => s.currentTime);
  const units = useAppStore((s) => s.units);
  const setCurrentTime = useAppStore((s) => s.setCurrentTime);
  const setPlaying = useAppStore((s) => s.setPlaying);

  if (!timeline) return null;
  const activeDay = dayIndexOf(timeline, currentTime);

  function selectDay(dayStart: number) {
    setPlaying(false);
    // Jump to local noon of that day for a representative view.
    setCurrentTime(dayStart + 12 * HOUR_MS);
  }

  return (
    <div className="forecast panel">
      {timeline.daily.map((d, i) => {
        const info = describeCode(d.weatherCode, true);
        return (
          <button
            key={d.time}
            className={`day${i === activeDay ? " active" : ""}`}
            onClick={() => selectDay(d.time)}
          >
            <div className="dow">
              {i === 0 ? "Today" : formatDay(d.time, timeline)}
            </div>
            <div className="di">{info.icon}</div>
            <div>
              <span className="hi">{formatTemp(d.tempMaxC, units)}</span>
              <span className="lo">{formatTemp(d.tempMinC, units)}</span>
            </div>
            <div className="pop">
              {d.precipProbabilityMax >= 0.1
                ? `💧 ${Math.round(d.precipProbabilityMax * 100)}%`
                : ""}
            </div>
          </button>
        );
      })}
    </div>
  );
}
