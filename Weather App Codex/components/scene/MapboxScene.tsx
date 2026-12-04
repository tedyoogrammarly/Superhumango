"use client";

import { useEffect, useRef } from "react";
import type { Map as MapboxMap } from "mapbox-gl";

import type { LocationChoice } from "@/lib/location/types";
import type { SceneSnapshot } from "@/lib/weather/types";

export function MapboxScene({ location, scene }: { location: LocationChoice; scene: SceneSnapshot }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapboxMap | null>(null);
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  useEffect(() => {
    if (!token || !containerRef.current || mapRef.current) return;
    let cancelled = false;

    void import("mapbox-gl").then((module) => {
      if (cancelled || !containerRef.current) return;
      const mapboxgl = module.default;
      mapboxgl.accessToken = token;
      const map = new mapboxgl.Map({
        container: containerRef.current,
        style: "mapbox://styles/mapbox/standard-satellite",
        center: [location.longitude, location.latitude],
        zoom: 12.4,
        pitch: 64,
        bearing: -18,
        antialias: true,
        attributionControl: true,
      });
      mapRef.current = map;
      map.on("style.load", () => {
        if (!map.getSource("mapbox-dem")) {
          map.addSource("mapbox-dem", {
            type: "raster-dem",
            url: "mapbox://mapbox.mapbox-terrain-dem-v1",
            tileSize: 512,
            maxzoom: 14,
          });
        }
        map.setTerrain({ source: "mapbox-dem", exaggeration: 1.15 });
        map.setFog({
          range: [0.5, 9],
          color: scene.horizon,
          "high-color": scene.skyTop,
          "horizon-blend": Math.min(0.3, scene.fogDensity),
        });
      });
    });

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [token]);

  useEffect(() => {
    mapRef.current?.flyTo({
      center: [location.longitude, location.latitude],
      duration: 1_100,
      essential: true,
    });
  }, [location.latitude, location.longitude]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map?.isStyleLoaded()) return;
    map.setFog({
      range: [0.5, 9],
      color: scene.horizon,
      "high-color": scene.skyTop,
      "horizon-blend": Math.min(0.3, scene.fogDensity),
    });
  }, [scene.fogDensity, scene.horizon, scene.skyTop]);

  if (!token) return null;
  return <div ref={containerRef} className="mapbox-scene" aria-hidden="true" />;
}
