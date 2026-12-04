import SunCalc from "suncalc";

export interface SunState {
  altitude: number; // radians, 0 = horizon, +pi/2 = zenith, negative = below
  azimuth: number; // radians, SunCalc convention (0 = south, +west)
  /** Unit direction vector in scene space (y up). */
  dir: [number, number, number];
}

/**
 * Real solar position for an absolute instant and location. We compute this
 * directly (rather than interpolating) so sunrise/sunset are always correct as
 * the user scrubs time.
 */
export function sunState(timeMs: number, lat: number, lng: number): SunState {
  const p = SunCalc.getPosition(new Date(timeMs), lat, lng);
  const cosA = Math.cos(p.altitude);
  // Map (altitude, azimuth) -> scene direction. Azimuth 0 = south (-Z),
  // increasing toward west (+X). Exact compass alignment is not critical for a
  // stylized scene; a consistent rise/set arc is what matters.
  return {
    altitude: p.altitude,
    azimuth: p.azimuth,
    dir: [cosA * Math.sin(p.azimuth), Math.sin(p.altitude), cosA * Math.cos(p.azimuth)],
  };
}

export function moonAltitude(timeMs: number, lat: number, lng: number): number {
  return SunCalc.getMoonPosition(new Date(timeMs), lat, lng).altitude;
}
