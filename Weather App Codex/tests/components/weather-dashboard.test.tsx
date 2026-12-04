import { render, screen } from "@testing-library/react";

import { WeatherDashboard } from "@/components/dashboard/WeatherDashboard";
import { AppProviders } from "@/components/providers/AppProviders";

describe("WeatherDashboard", () => {
  it("renders a complete demo forecast with scene, metrics, days, and timeline", async () => {
    render(
      <AppProviders>
        <WeatherDashboard demo />
      </AppProviders>,
    );

    expect(await screen.findByRole("heading", { name: /san francisco, california/i })).toBeInTheDocument();
    expect(screen.getByText(/partly cloudy/i)).toBeInTheDocument();
    expect(screen.getByLabelText("Seven day forecast").querySelectorAll("button")).toHaveLength(7);
    expect(screen.getByRole("slider", { name: /weather time/i })).toBeInTheDocument();
    expect(screen.getByLabelText("Atmospheric weather scene")).toBeInTheDocument();
  });
});
