"use client";

import { useEffect, useState } from "react";

import { WeatherDashboard } from "./WeatherDashboard";

export function WeatherApp() {
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    setDemo(new URLSearchParams(window.location.search).get("demo") === "1");
  }, []);

  return <WeatherDashboard key={demo ? "demo" : "live"} demo={demo} />;
}
