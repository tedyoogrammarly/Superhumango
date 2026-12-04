export type LocationChoice = {
  id?: string;
  label: string;
  country?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  accuracyM?: number;
  source: "browser" | "search" | "demo";
};

export type LocationStatus =
  | "idle"
  | "requesting"
  | "success"
  | "denied"
  | "unavailable"
  | "error";

export type BrowserCoordinates = {
  latitude: number;
  longitude: number;
  accuracyM: number;
};
