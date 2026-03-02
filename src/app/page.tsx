"use client";

import { useState, useCallback, useRef } from "react";
import { DropZone } from "@/components/drop-zone";
import { FileInfo } from "@/components/file-info";
import { MetadataTable } from "@/components/metadata-table";
import { MapEmbed } from "@/components/map-embed";
import { extractExif, type ExifResult } from "@/lib/exif";

type Status = "idle" | "processing" | "done" | "error";

export default function Home() {
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<ExifResult | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const changeInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    setStatus("processing");
    setError(null);
    setResult(null);

    if (file.type.startsWith("image/") || file.type.startsWith("video/")) {
      setPreview(URL.createObjectURL(file));
    } else {
      setPreview(null);
    }

    try {
      const data = await extractExif(file);
      setResult(data);
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to extract metadata");
      setStatus("error");
    }
  }, []);

  const reset = useCallback(() => {
    setStatus("idle");
    setResult(null);
    setPreview(null);
    setError(null);
  }, []);

  return (
    <main className="min-h-screen">
      <div className="max-w-3xl mx-auto px-4 py-12 sm:py-20">
        <header className="text-center mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            EXIF Extract
          </h1>
          <p className="text-neutral-500 mt-2">
            Drop any file to extract its metadata and location data
          </p>
        </header>

        {status === "idle" && <DropZone onFile={handleFile} />}

        {status === "processing" && (
          <div className="flex flex-col items-center justify-center gap-4 py-20">
            <div className="w-8 h-8 border-2 border-neutral-300 border-t-neutral-800 dark:border-neutral-600 dark:border-t-neutral-200 rounded-full animate-spin" />
            <p className="text-sm text-neutral-500">Extracting metadata…</p>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-4">
            <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-6 text-center">
              <p className="text-red-600 dark:text-red-400 font-medium">
                {error}
              </p>
            </div>
            <div className="text-center">
              <button
                onClick={reset}
                className="text-sm text-blue-500 hover:text-blue-600 transition-colors"
              >
                ← Try another file
              </button>
            </div>
          </div>
        )}

        {status === "done" && result && (
          <div className="space-y-6">
            <input
              ref={changeInputRef}
              type="file"
              className="hidden"
              accept="image/*,video/*,audio/*,.heic,.heif,.cr2,.nef,.arw,.dng,.orf,.rw2,.pef,.srw,.tiff,.tif"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
                if (changeInputRef.current) changeInputRef.current.value = "";
              }}
            />

            <FileInfo
              info={result.fileInfo}
              preview={preview}
              onChangeFile={() => changeInputRef.current?.click()}
            />

            {result.gps ? (
              <MapEmbed gps={result.gps} />
            ) : (
              <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 p-5">
                <div className="flex items-start gap-3">
                  <svg
                    className="w-5 h-5 text-amber-500 shrink-0 mt-0.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                    />
                  </svg>
                  <div>
                    <p className="font-medium text-amber-800 dark:text-amber-300">
                      No location data
                    </p>
                    <p className="text-sm text-amber-700/80 dark:text-amber-400/70 mt-0.5">
                      This file doesn&apos;t contain GPS coordinates. Location data is typically embedded by phone cameras — desktop screenshots, edited images, and most videos won&apos;t have it.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <MetadataTable metadata={result.metadata} />

            <div className="text-center pt-4 pb-8">
              <button
                onClick={() => changeInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors text-sm font-medium"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 4.5v15m7.5-7.5h-15"
                  />
                </svg>
                Analyze another file
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
