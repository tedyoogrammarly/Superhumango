import { Navigation } from "lucide-react";

import { formatLocalTime, formatTemperature } from "@/lib/time/format";
import { weatherLabel } from "@/lib/weather/codes";
import type { WeatherSample } from "@/lib/weather/types";
import type { DisplayUnits } from "@/stores/weather-ui-store";

import { WeatherIcon } from "../ui/WeatherIcon";

export function CurrentConditions({
  location,
  timezone,
  sample,
  units,
}: {
  location: string;
  timezone: string;
  sample: WeatherSample;
  units: DisplayUnits;
}) {
  return (
    <div className="current-conditions">
      <div className="scene-location">
        <Navigation aria-hidden="true" size={14} />
        <h2>{location}</h2>
      </div>
      <div className="current-reading">
        <span className="current-temperature">{formatTemperature(sample.temperatureC, units)}</span>
        <div className="current-summary">
          <WeatherIcon code={sample.weatherCode} size={30} />
          <div>
            <strong>{weatherLabel(sample.weatherCode)}</strong>
            <span>{formatLocalTime(sample.timeMs, timezone)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
