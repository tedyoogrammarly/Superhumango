import { Droplets, Eye, Gauge, Umbrella, Wind } from "lucide-react";

import { formatTemperature, formatVisibility, formatWind } from "@/lib/time/format";
import type { WeatherSample } from "@/lib/weather/types";
import type { DisplayUnits } from "@/stores/weather-ui-store";

function Metric({
  icon,
  label,
  value,
  detail,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="metric-card">
      <div className="metric-icon">{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}

export function WeatherMetrics({ sample, units }: { sample: WeatherSample; units: DisplayUnits }) {
  return (
    <section className="metrics-grid" aria-label="Weather details">
      <Metric
        icon={<Gauge aria-hidden="true" size={18} />}
        label="Feels like"
        value={formatTemperature(sample.apparentTemperatureC, units)}
        detail="Apparent temperature"
      />
      <Metric
        icon={<Droplets aria-hidden="true" size={18} />}
        label="Humidity"
        value={`${Math.round(sample.humidityPct)}%`}
        detail={sample.humidityPct > 75 ? "Moist air" : "Comfortable"}
      />
      <Metric
        icon={<Wind aria-hidden="true" size={18} />}
        label="Wind"
        value={formatWind(sample.windSpeedMps, units)}
        detail={`Gusts ${formatWind(sample.windGustMps, units)}`}
      />
      <Metric
        icon={<Umbrella aria-hidden="true" size={18} />}
        label="Precipitation"
        value={`${Math.round(sample.precipitationProbabilityPct)}%`}
        detail={`${sample.precipitationMm.toFixed(1)} mm this hour`}
      />
      <Metric
        icon={<Eye aria-hidden="true" size={18} />}
        label="Visibility"
        value={formatVisibility(sample.visibilityM, units)}
        detail={sample.visibilityM < 5_000 ? "Reduced" : "Clear distance"}
      />
    </section>
  );
}
