"use client";

import { useMemo } from "react";
import { useAppStore } from "@/store/useAppStore";
import { sampleTimeline, scrubMin } from "@/lib/timeline";
import { formatClock, formatDayLong, formatTemp, relativeLabel } from "@/lib/units";

export default function TimeScrubber() {
  const timeline = useAppStore((s) => s.timeline);
  const currentTime = useAppStore((s) => s.currentTime);
  const isPlaying = useAppStore((s) => s.isPlaying);
  const units = useAppStore((s) => s.units);
  const setCurrentTime = useAppStore((s) => s.setCurrentTime);
  const togglePlay = useAppStore((s) => s.togglePlay);
  const setPlaying = useAppStore((s) => s.setPlaying);
  const resetToNow = useAppStore((s) => s.resetToNow);

  const bounds = useMemo(() => {
    if (!timeline) return null;
    const min = scrubMin(timeline);
    const max = timeline.endMs;
    const span = Math.max(1, max - min);
    const ticks = timeline.daily
      .filter((d) => d.time >= min && d.time <= max)
      .map((d) => ({ time: d.time, pct: ((d.time - min) / span) * 100 }));
    const nowPct = ((timeline.nowMs - min) / span) * 100;
    return { min, max, span, ticks, nowPct };
  }, [timeline]);

  const frame = useMemo(
    () => sampleTimeline(timeline, currentTime),
    [timeline, currentTime],
  );

  if (!timeline || !bounds) return null;

  return (
    <div className="scrubber panel">
      <div className="scrubber-head">
        <button
          className="play"
          onClick={togglePlay}
          aria-label={isPlaying ? "Pause" : "Play time-lapse"}
        >
          {isPlaying ? "⏸" : "▶"}
        </button>
        <div className="scrub-labels">
          <span className="big">
            {relativeLabel(currentTime, timeline) === "Now"
              ? "Now"
              : formatClock(currentTime, timeline)}
          </span>
          <span className="sub">
            {formatDayLong(currentTime, timeline)} · {formatTemp(frame.temperatureC, units)}
          </span>
        </div>
        <div className="scrub-spacer" />
        <button className="chip" onClick={resetToNow}>
          Jump to now
        </button>
      </div>

      <div className="track-wrap">
        <input
          type="range"
          min={bounds.min}
          max={bounds.max}
          step={5 * 60 * 1000}
          value={currentTime}
          onChange={(e) => {
            setPlaying(false);
            setCurrentTime(Number(e.target.value));
          }}
        />
        {bounds.nowPct >= 0 && bounds.nowPct <= 100 && (
          <div className="now-marker" style={{ left: `${bounds.nowPct}%` }} />
        )}
        <div className="ticks">
          {bounds.ticks.map((t, i) => (
            <span className="tick" key={t.time} style={{ left: `${t.pct}%` }}>
              {i === 0 ? "Today" : formatDayLong(t.time, timeline).split(",")[0]}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
