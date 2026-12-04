"use client";

import { Pause, Play, RotateCcw } from "lucide-react";

import { formatLocalTime } from "@/lib/time/format";
import type { WeatherTimeline as WeatherTimelineData } from "@/lib/weather/types";

export function WeatherTimeline({
  timeline,
  selectedTimeMs,
  nowMs,
  isPlaying,
  onTimeChange,
  onTogglePlayback,
}: {
  timeline: WeatherTimelineData;
  selectedTimeMs: number;
  nowMs: number;
  isPlaying: boolean;
  onTimeChange: (timeMs: number) => void;
  onTogglePlayback: () => void;
}) {
  const minimum = timeline.hourly[0].timeMs;
  const maximum = timeline.hourly[timeline.hourly.length - 1].timeMs;
  const progress = ((selectedTimeMs - minimum) / (maximum - minimum)) * 100;
  const nowProgress = ((nowMs - minimum) / (maximum - minimum)) * 100;

  return (
    <section className="timeline-panel" aria-label="Weather through time">
      <div className="timeline-heading">
        <div>
          <span className="section-eyebrow">Weather through time</span>
          <strong>{formatLocalTime(selectedTimeMs, timeline.timezone)}</strong>
        </div>
        <div className="timeline-actions">
          <button
            type="button"
            className="icon-action"
            aria-label={isPlaying ? "Pause timeline" : "Play timeline"}
            onClick={onTogglePlayback}
          >
            {isPlaying ? <Pause aria-hidden="true" size={17} /> : <Play aria-hidden="true" size={17} />}
          </button>
          <button
            type="button"
            className="now-action"
            aria-label="Return to now"
            onClick={() => onTimeChange(nowMs)}
          >
            <RotateCcw aria-hidden="true" size={15} />
            Now
          </button>
        </div>
      </div>
      <div className="timeline-track" style={{ "--timeline-progress": `${progress}%` } as React.CSSProperties}>
        <div className="timeline-past" style={{ width: `${nowProgress}%` }} />
        <div className="timeline-now" style={{ left: `${nowProgress}%` }}><span>Now</span></div>
        <input
          type="range"
          min={minimum}
          max={maximum}
          step={15 * 60 * 1_000}
          value={Math.min(maximum, Math.max(minimum, selectedTimeMs))}
          onChange={(event) => onTimeChange(Number(event.target.value))}
          aria-label="Weather time"
        />
      </div>
      <div className="timeline-legend" aria-hidden="true">
        <span>24 hours ago</span>
        <span>Forecast</span>
        <span>+7 days</span>
      </div>
    </section>
  );
}
