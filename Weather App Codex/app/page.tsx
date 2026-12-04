import { WeatherApp } from "@/components/dashboard/WeatherApp";
import { AppProviders } from "@/components/providers/AppProviders";

export default function Page() {
  return (
    <AppProviders>
      <WeatherApp />
    </AppProviders>
  );
}
