import { fireEvent, render, screen } from "@testing-library/react";

import { WeatherTimeline } from "@/components/timeline/WeatherTimeline";
import { createDemoTimeline } from "@/lib/weather/demo-data";

describe("WeatherTimeline", () => {
  const nowMs = Date.UTC(2026, 6, 10, 19);
  const timeline = createDemoTimeline(nowMs);

  it("reports selected time when the scrubber changes", () => {
    const onTimeChange = vi.fn();
    render(
      <WeatherTimeline
        timeline={timeline}
        selectedTimeMs={nowMs}
        nowMs={nowMs}
        isPlaying={false}
        onTimeChange={onTimeChange}
        onTogglePlayback={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByRole("slider", { name: /weather time/i }), {
      target: { value: String(nowMs + 3_600_000) },
    });

    expect(onTimeChange).toHaveBeenCalledWith(nowMs + 3_600_000);
  });

  it("returns to the supplied current time", () => {
    const onTimeChange = vi.fn();
    render(
      <WeatherTimeline
        timeline={timeline}
        selectedTimeMs={nowMs + 10 * 3_600_000}
        nowMs={nowMs}
        isPlaying={false}
        onTimeChange={onTimeChange}
        onTogglePlayback={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /return to now/i }));

    expect(onTimeChange).toHaveBeenCalledWith(nowMs);
  });
});
