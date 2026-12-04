import type { Metadata } from "next";
import type { ReactNode } from "react";

import "mapbox-gl/dist/mapbox-gl.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Atmos | Weather in motion",
  description: "Explore local weather through time in an atmospheric 3D scene.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
