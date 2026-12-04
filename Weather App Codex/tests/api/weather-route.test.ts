import { GET } from "@/app/api/weather/route";

const dailyTimes = Array.from({ length: 7 }, (_, index) => 1_783_684_800 + index * 86_400);

function providerResponse() {
  return {
    latitude: 37.77,
    longitude: -122.42,
    elevation: 18,
    timezone: "America/Los_Angeles",
    utc_offset_seconds: -25_200,
    current: {
      time: 1_783_710_000,
      temperature_2m: 18,
      apparent_temperature: 17,
      relative_humidity_2m: 72,
      precipitation: 0,
      rain: 0,
      snowfall: 0,
      weather_code: 2,
      cloud_cover: 40,
      wind_speed_10m: 14.4,
      wind_direction_10m: 250,
      wind_gusts_10m: 21.6,
      is_day: 1,
    },
    hourly: {
      time: [1_783_706_400, 1_783_710_000],
      temperature_2m: [17, 18],
      apparent_temperature: [16, 17],
      relative_humidity_2m: [75, 72],
      precipitation: [0, 0],
      precipitation_probability: [5, 5],
      rain: [0, 0],
      snowfall: [0, 0],
      cloud_cover: [45, 40],
      cloud_cover_low: [20, 18],
      cloud_cover_mid: [15, 12],
      cloud_cover_high: [10, 10],
      visibility: [16_000, 18_000],
      wind_speed_10m: [10.8, 14.4],
      wind_direction_10m: [245, 250],
      wind_gusts_10m: [18, 21.6],
      shortwave_radiation: [500, 650],
      weather_code: [2, 2],
      is_day: [1, 1],
    },
    daily: {
      time: dailyTimes,
      weather_code: [2, 1, 0, 3, 61, 2, 0],
      temperature_2m_max: [20, 21, 23, 19, 18, 21, 24],
      temperature_2m_min: [13, 14, 15, 13, 12, 14, 16],
      sunrise: dailyTimes.map((time) => time + 46_800),
      sunset: dailyTimes.map((time) => time + 99_000),
      precipitation_sum: [0, 0, 0, 0, 5, 0, 0],
      precipitation_probability_max: [10, 5, 5, 20, 70, 15, 5],
      wind_speed_10m_max: [18, 20, 17, 24, 28, 19, 16],
      wind_gusts_10m_max: [30, 32, 26, 38, 45, 31, 25],
    },
  };
}

describe("GET /api/weather", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("rounds coordinates and returns a normalized timeline", async () => {
    const fetchMock = vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify(providerResponse()), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const response = await GET(
      new Request(
        "http://localhost/api/weather?latitude=37.7749&longitude=-122.4194&label=San%20Francisco",
      ),
    );
    const body = await response.json();
    const upstreamUrl = new URL(String(fetchMock.mock.calls[0][0]));

    expect(response.status).toBe(200);
    expect(upstreamUrl.searchParams.get("latitude")).toBe("37.77");
    expect(upstreamUrl.searchParams.get("longitude")).toBe("-122.42");
    expect(upstreamUrl.searchParams.get("past_hours")).toBe("24");
    expect(upstreamUrl.searchParams.get("forecast_hours")).toBe("168");
    expect(body.provider).toBe("open-meteo");
    expect(body.location.label).toBe("San Francisco");
    expect(body.hourly[1].windSpeedMps).toBe(4);
    expect(body.daily).toHaveLength(7);
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=600");
  });

  it("rejects invalid coordinates without calling the provider", async () => {
    const fetchMock = vi.spyOn(global, "fetch");

    const response = await GET(
      new Request("http://localhost/api/weather?latitude=100&longitude=0"),
    );

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns a stable upstream error response", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(new Response("rate limited", { status: 429 }));

    const response = await GET(
      new Request("http://localhost/api/weather?latitude=37.77&longitude=-122.42"),
    );
    const body = await response.json();

    expect(response.status).toBe(429);
    expect(body.error).toBe("Weather service rate limit reached");
  });

  it("rejects empty provider timelines as invalid data", async () => {
    const empty = providerResponse();
    empty.hourly.time = [];
    vi.spyOn(global, "fetch").mockResolvedValue(Response.json(empty));

    const response = await GET(
      new Request("http://localhost/api/weather?latitude=37.77&longitude=-122.42"),
    );
    const body = await response.json();

    expect(response.status).toBe(502);
    expect(body.error).toBe("Weather service returned invalid data");
  });
});
