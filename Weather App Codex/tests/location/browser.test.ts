import { getBrowserLocation } from "@/lib/location/browser";

describe("getBrowserLocation", () => {
  it("resolves normalized coordinates from browser geolocation", async () => {
    const geolocation = {
      getCurrentPosition: vi.fn((success: PositionCallback) => {
        success({
          coords: {
            latitude: 37.7749,
            longitude: -122.4194,
            accuracy: 25,
          },
        } as GeolocationPosition);
      }),
    };

    const result = await getBrowserLocation(geolocation as unknown as Geolocation);

    expect(result).toEqual({ latitude: 37.7749, longitude: -122.4194, accuracyM: 25 });
    expect(geolocation.getCurrentPosition).toHaveBeenCalledWith(
      expect.any(Function),
      expect.any(Function),
      { enableHighAccuracy: false, timeout: 8_000, maximumAge: 900_000 },
    );
  });

  it("maps permission denial to a stable error code", async () => {
    const geolocation = {
      getCurrentPosition: vi.fn((_success: PositionCallback, failure: PositionErrorCallback) => {
        failure({ code: 1, message: "denied" } as GeolocationPositionError);
      }),
    };

    await expect(getBrowserLocation(geolocation as unknown as Geolocation)).rejects.toMatchObject({
      code: "denied",
    });
  });
});
