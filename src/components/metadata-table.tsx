"use client";

import { useState, useMemo } from "react";

interface MetadataTableProps {
  metadata: Record<string, unknown>;
}

const CATEGORY_MAP: Record<string, string[]> = {
  Camera: [
    "Make",
    "Model",
    "LensMake",
    "LensModel",
    "LensInfo",
    "BodySerialNumber",
    "LensSerialNumber",
    "Software",
    "HostComputer",
  ],
  Exposure: [
    "ExposureTime",
    "FNumber",
    "ISO",
    "ISOSpeedRatings",
    "ExposureProgram",
    "ExposureMode",
    "ExposureBiasValue",
    "ExposureCompensation",
    "MeteringMode",
    "Flash",
    "WhiteBalance",
    "ShutterSpeedValue",
    "ApertureValue",
    "BrightnessValue",
    "MaxApertureValue",
  ],
  Image: [
    "ImageWidth",
    "ImageHeight",
    "ExifImageWidth",
    "ExifImageHeight",
    "Orientation",
    "XResolution",
    "YResolution",
    "ResolutionUnit",
    "ColorSpace",
    "BitsPerSample",
    "SamplesPerPixel",
    "Compression",
    "PhotometricInterpretation",
    "PixelXDimension",
    "PixelYDimension",
    "SubjectArea",
  ],
  Focus: [
    "FocalLength",
    "FocalLengthIn35mmFormat",
    "FocalPlaneXResolution",
    "FocalPlaneYResolution",
    "FocalPlaneResolutionUnit",
    "SubjectDistance",
    "SubjectDistanceRange",
  ],
  GPS: [
    "latitude",
    "longitude",
    "GPSLatitude",
    "GPSLongitude",
    "GPSAltitude",
    "GPSAltitudeRef",
    "GPSSpeed",
    "GPSSpeedRef",
    "GPSImgDirection",
    "GPSImgDirectionRef",
    "GPSDestBearing",
    "GPSDestBearingRef",
    "GPSHPositioningError",
    "GPSDateStamp",
    "GPSTimeStamp",
  ],
  Date: [
    "DateTimeOriginal",
    "CreateDate",
    "ModifyDate",
    "DateTimeDigitized",
    "OffsetTime",
    "OffsetTimeOriginal",
    "OffsetTimeDigitized",
    "SubSecTime",
    "SubSecTimeOriginal",
    "SubSecTimeDigitized",
  ],
  Color: [
    "ProfileDescription",
    "ProfileName",
    "ColorSpaceData",
    "ProfileConnectionSpace",
    "RenderingIntent",
    "DeviceModelDesc",
    "DeviceMfgDesc",
    "WhitePoint",
    "PrimaryChromaticities",
    "YCbCrCoefficients",
    "YCbCrSubSampling",
    "YCbCrPositioning",
  ],
  Scene: [
    "SceneType",
    "SceneCaptureType",
    "CustomRendered",
    "Contrast",
    "Saturation",
    "Sharpness",
    "DigitalZoomRatio",
    "GainControl",
    "SubjectArea",
    "LightSource",
  ],
};

function categorize(metadata: Record<string, unknown>) {
  const categories: Record<string, Record<string, unknown>> = {};
  const used = new Set<string>();

  for (const [category, keys] of Object.entries(CATEGORY_MAP)) {
    const entries: Record<string, unknown> = {};
    for (const key of keys) {
      if (key in metadata) {
        entries[key] = metadata[key];
        used.add(key);
      }
    }
    if (Object.keys(entries).length > 0) categories[category] = entries;
  }

  const other: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(metadata)) {
    if (!used.has(key)) other[key] = val;
  }
  if (Object.keys(other).length > 0) categories["Other"] = other;

  return categories;
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") {
    if (Number.isInteger(value)) return value.toString();
    return value.toFixed(4).replace(/\.?0+$/, "");
  }
  if (Array.isArray(value)) return value.map(formatValue).join(", ");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function formatLabel(key: string): string {
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/^GPS/, "GPS ")
    .replace(/^ICC/, "ICC ")
    .trim();
}

export function MetadataTable({ metadata }: MetadataTableProps) {
  const categories = useMemo(() => categorize(metadata), [metadata]);
  const categoryNames = Object.keys(categories);
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(categoryNames)
  );

  const toggle = (name: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  if (categoryNames.length === 0) {
    return (
      <div className="text-center py-12 text-neutral-500">
        <p className="text-lg font-medium">No metadata found</p>
        <p className="text-sm mt-1">
          This file doesn&apos;t contain readable EXIF data
        </p>
      </div>
    );
  }

  const totalFields = Object.values(metadata).length;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          Metadata{" "}
          <span className="text-sm font-normal text-neutral-500">
            ({totalFields} fields)
          </span>
        </h2>
        <button
          onClick={() =>
            setExpanded((prev) =>
              prev.size === categoryNames.length
                ? new Set()
                : new Set(categoryNames)
            )
          }
          className="text-xs text-blue-500 hover:text-blue-600 transition-colors"
        >
          {expanded.size === categoryNames.length
            ? "Collapse all"
            : "Expand all"}
        </button>
      </div>

      {categoryNames.map((name) => (
        <div
          key={name}
          className="rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden"
        >
          <button
            onClick={() => toggle(name)}
            className="w-full flex items-center justify-between px-4 py-3 bg-neutral-50 dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-left"
          >
            <span className="text-sm font-semibold">{name}</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-neutral-500">
                {Object.keys(categories[name]).length}
              </span>
              <svg
                className={`w-4 h-4 text-neutral-400 transition-transform ${
                  expanded.has(name) ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                />
              </svg>
            </div>
          </button>

          {expanded.has(name) && (
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {Object.entries(categories[name]).map(([key, value]) => (
                <div
                  key={key}
                  className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4 px-4 py-2.5 text-sm"
                >
                  <span className="sm:w-48 shrink-0 text-neutral-500 font-mono text-xs">
                    {formatLabel(key)}
                  </span>
                  <span className="font-mono text-xs break-all">
                    {formatValue(value)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
