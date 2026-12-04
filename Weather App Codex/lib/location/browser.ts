import type { BrowserCoordinates } from "./types";

export type BrowserLocationErrorCode = "denied" | "unavailable" | "timeout" | "unsupported";

export class BrowserLocationError extends Error {
  constructor(public readonly code: BrowserLocationErrorCode, message: string) {
    super(message);
    this.name = "BrowserLocationError";
  }
}

export function getBrowserLocation(
  geolocation: Geolocation | undefined = globalThis.navigator?.geolocation,
): Promise<BrowserCoordinates> {
  if (!geolocation) {
    return Promise.reject(new BrowserLocationError("unsupported", "Location is not supported"));
  }

  return new Promise((resolve, reject) => {
    geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracyM: position.coords.accuracy,
        });
      },
      (error) => {
        const code = error.code === 1 ? "denied" : error.code === 3 ? "timeout" : "unavailable";
        reject(new BrowserLocationError(code, error.message));
      },
      { enableHighAccuracy: false, timeout: 8_000, maximumAge: 900_000 },
    );
  });
}
