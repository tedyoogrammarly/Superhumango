"use client";

import { useMemo } from "react";
import { useAppStore } from "@/store/useAppStore";
import { sampleTimeline } from "@/lib/timeline";
import { describeCode } from "@/lib/weather/codes";
import {
  formatTemp,
  formatWind,
  relativeLabel,
  windCompass,
} from "@/lib/units";

export default function CurrentConditions() {
  const timeline = useAppStore((s) => s.timeline);
  const currentTime = useAppStore((s) => s.currentTime);
  const units = useAppStore((s) => s.units);

  const frame = useMemo(
    () => sampleTimeline(timeline, currentTime),
    [timeline, currentTime],
  );

  if (!timeline) return null;
  const info = describeCode(frame.weatherCode, frame.isDay === 1);
  const viewing = relativeLabel(currentTime, timeline);

  return (
    <div className="current panel">
      <div className="place">📍 {timeline.location.name}</div>
      <div className="viewing">{viewing}</div>

      <div className="temp-row">
        <div className="temp">{formatTemp(frame.temperatureC, units)}</div>
        <div className="icon">{info.icon}</div>
      </div>
      <div className="label">{info.label}</div>

      <div className="metrics">
        <div>
          Feels like <b>{formatTemp(frame.apparentTempC, units)}</b>
        </div>
        <div>
          Humidity <b>{Math.round(frame.humidity * 100)}%</b>
        </div>
        <div>
          Wind{" "}
          <b>
            {formatWind(frame.windSpeed, units)} {windCompass(frame.windDirection)}
          </b>
        </div>
        <div>
          Precip <b>{Math.round(frame.precipProbability * 100)}%</b>
        </div>
        <div>
          Clouds <b>{Math.round(frame.cloudCover * 100)}%</b>
        </div>
        <div>
          Visibility <b>{Math.round(frame.visibilityM / 1000)} km</b>
        </div>
      </div>
    </div>
  );
}
