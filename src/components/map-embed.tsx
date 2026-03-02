"use client";

import { GpsData } from "@/lib/exif";

interface MapEmbedProps {
  gps: GpsData;
}

export function MapEmbed({ gps }: MapEmbedProps) {
  const { latitude, longitude } = gps;
  const query = `${latitude},${longitude}`;
  const src = `https://www.google.com/maps?q=${query}&z=15&output=embed`;

  return (
    <div className="w-full rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800">
      <div className="flex items-center justify-between px-4 py-3 bg-neutral-50 dark:bg-neutral-900">
        <h3 className="text-sm font-semibold">Location</h3>
        <a
          href={`https://www.google.com/maps?q=${query}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-blue-500 hover:text-blue-600 transition-colors"
        >
          Open in Google Maps ↗
        </a>
      </div>

      <iframe
        src={src}
        width="100%"
        height="350"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title="EXIF Location"
      />

      <div className="flex gap-6 px-4 py-3 text-xs text-neutral-500 bg-neutral-50 dark:bg-neutral-900">
        <span>Lat: {latitude.toFixed(6)}°</span>
        <span>Lng: {longitude.toFixed(6)}°</span>
        {gps.altitude != null && <span>Alt: {gps.altitude.toFixed(1)}m</span>}
      </div>
    </div>
  );
}
