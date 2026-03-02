import exifr from "exifr";

export interface GpsData {
  latitude: number;
  longitude: number;
  altitude?: number;
}

export interface ExifResult {
  metadata: Record<string, unknown>;
  gps: GpsData | null;
  fileInfo: {
    name: string;
    size: number;
    type: string;
    lastModified: number;
  };
}

const EXCLUDED_KEYS = new Set([
  "MakerNote",
  "undefined",
  "UserComment",
  "ComponentsConfiguration",
  "FileSource",
  "SceneType",
  "thumbnail",
  "ThumbnailOffset",
  "ThumbnailLength",
]);

function cleanValue(value: unknown): unknown {
  if (value instanceof Date) return value.toISOString();
  if (value instanceof Uint8Array) return `Binary (${value.length} bytes)`;
  if (ArrayBuffer.isView(value)) return `Buffer (${value.byteLength} bytes)`;
  if (Array.isArray(value)) return value.map(cleanValue);
  if (typeof value === "object" && value !== null) {
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (!EXCLUDED_KEYS.has(k)) cleaned[k] = cleanValue(v);
    }
    return cleaned;
  }
  return value;
}

export async function extractExif(file: File): Promise<ExifResult> {
  const fileInfo = {
    name: file.name,
    size: file.size,
    type: file.type || "unknown",
    lastModified: file.lastModified,
  };

  let metadata: Record<string, unknown> = {};
  let gps: GpsData | null = null;

  try {
    const parsed = await exifr.parse(file, {
      tiff: true,
      xmp: true,
      icc: true,
      iptc: true,
      jfif: true,
      ihdr: true,
      gps: true,
      exif: true,
      interop: true,
      makerNote: false,
      userComment: false,
      translateKeys: true,
      translateValues: true,
      reviveValues: true,
      mergeOutput: true,
    });

    if (parsed) {
      for (const [key, value] of Object.entries(parsed)) {
        if (!EXCLUDED_KEYS.has(key) && value !== undefined && value !== null) {
          metadata[key] = cleanValue(value);
        }
      }
    }
  } catch {
    // file type may not support full EXIF - try GPS only fallback
  }

  try {
    const gpsData = await exifr.gps(file);
    if (gpsData?.latitude != null && gpsData?.longitude != null) {
      gps = {
        latitude: gpsData.latitude,
        longitude: gpsData.longitude,
      };
    }
  } catch {
    // no GPS data available
  }

  if (gps && metadata.GPSAltitude != null) {
    gps.altitude = Number(metadata.GPSAltitude);
  }

  return { metadata, gps, fileInfo };
}
