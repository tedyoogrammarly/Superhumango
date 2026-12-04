import { act, fireEvent, render, screen } from "@testing-library/react";

import { LocationGate } from "@/components/location/LocationGate";

describe("LocationGate", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("requests browser location only after the user action", () => {
    const onUseLocation = vi.fn();

    render(
      <LocationGate
        status="idle"
        onUseLocation={onUseLocation}
        onSelectLocation={vi.fn()}
      />,
    );

    expect(onUseLocation).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /use my location/i }));
    expect(onUseLocation).toHaveBeenCalledOnce();
  });

  it("shows debounced city search results and selects one", async () => {
    vi.useFakeTimers();
    const onSelectLocation = vi.fn();
    vi.spyOn(global, "fetch").mockResolvedValue(
      Response.json({
        results: [
          {
            id: "5391959",
            label: "San Francisco, California",
            country: "United States",
            latitude: 37.7749,
            longitude: -122.4194,
            timezone: "America/Los_Angeles",
          },
        ],
      }),
    );

    render(
      <LocationGate
        status="idle"
        onUseLocation={vi.fn()}
        onSelectLocation={onSelectLocation}
      />,
    );
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "San Francisco" } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(350);
    });

    const result = screen.getByRole("button", { name: /san francisco, california/i });
    fireEvent.click(result);

    expect(onSelectLocation).toHaveBeenCalledWith(expect.objectContaining({
      label: "San Francisco, California",
      source: "search",
    }));
  });

  it("explains permission denial without hiding search", () => {
    render(
      <LocationGate
        status="denied"
        onUseLocation={vi.fn()}
        onSelectLocation={vi.fn()}
      />,
    );

    expect(screen.getByText(/location access is off/i)).toBeInTheDocument();
    expect(screen.getByRole("searchbox")).toBeInTheDocument();
  });
});
