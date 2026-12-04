import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sun,
} from "lucide-react";

import { weatherKind } from "@/lib/weather/codes";

export function WeatherIcon({ code, size = 24 }: { code: number; size?: number }) {
  const kind = weatherKind(code);
  const props = { size, strokeWidth: 1.65, "aria-hidden": true } as const;

  if (kind === "clear") return <Sun {...props} />;
  if (kind === "fog") return <CloudFog {...props} />;
  if (kind === "drizzle" || kind === "rain" || kind === "shower") return <CloudRain {...props} />;
  if (kind === "snow") return <CloudSnow {...props} />;
  if (kind === "storm") return <CloudLightning {...props} />;
  if (code === 2) return <CloudSun {...props} />;
  return <Cloud {...props} />;
}
