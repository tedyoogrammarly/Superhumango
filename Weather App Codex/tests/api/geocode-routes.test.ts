import { GET as reverseGeocode } from "@/app/api/geocode/reverse/route";
import { GET as searchGeocode } from "@/app/api/geocode/search/route";

describe("geocoding routes", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("normalizes city search results", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      Response.json({
        results: [
          {
            id: 5391959,
            name: "San Francisco",
            latitude: 37.77493,
            longitude: -122.41942,
            timezone: "America/Los_Angeles",
            country: "United States",
            admin1: "California",
          },
        ],
      }),
    );

    const response = await searchGeocode(
      new Request("http://localhost/api/geocode/search?q=San%20Francisco"),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.results[0]).toEqual({
      id: "5391959",
      label: "San Francisco, California",
      country: "United States",
      latitude: 37.77493,
      longitude: -122.41942,
      timezone: "America/Los_Angeles",
    });
  });

  it("does not search for fewer than three characters", async () => {
    const fetchMock = vi.spyOn(global, "fetch");

    const response = await searchGeocode(
      new Request("http://localhost/api/geocode/search?q=SF"),
    );

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns a concise reverse geocoded label", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      Response.json({
        address: {
          city: "San Francisco",
          state: "California",
          country: "United States",
        },
      }),
    );

    const response = await reverseGeocode(
      new Request("http://localhost/api/geocode/reverse?latitude=37.77&longitude=-122.42"),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({
      label: "San Francisco, California",
      country: "United States",
    });
  });
});
