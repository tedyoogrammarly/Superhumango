import { createDemoTimeline } from "@/lib/weather/demo-data";

describe("createDemoTimeline", () => {
  it("creates a deterministic full scrub range and seven-day summary", () => {
    const now = Date.UTC(2026, 6, 10, 19);

    const timeline = createDemoTimeline(now);

    expect(timeline.provider).toBe("demo");
    expect(timeline.hourly[0].timeMs).toBe(now - 24 * 3_600_000);
    expect(timeline.hourly.at(-1)?.timeMs).toBe(now + 168 * 3_600_000);
    expect(timeline.hourly).toHaveLength(193);
    expect(timeline.daily).toHaveLength(7);
    expect(timeline.current.timeMs).toBe(now);
  });

  it("keeps clear and storm daily summaries consistent with their hourly windows", () => {
    const timeline = createDemoTimeline(Date.UTC(2026, 6, 10, 19));

    expect(timeline.daily[3].weatherCode).toBe(0);
    expect(timeline.daily[3].precipitationProbabilityMaxPct).toBeLessThan(20);
    expect(timeline.daily[4].weatherCode).toBe(95);
    expect(timeline.daily[4].precipitationProbabilityMaxPct).toBeGreaterThan(80);
  });
});
