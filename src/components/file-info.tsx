"use client";

interface FileInfoProps {
  info: {
    name: string;
    size: number;
    type: string;
    lastModified: number;
  };
  preview: string | null;
  onChangeFile?: () => void;
}

function formatSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0)} ${units[i]}`;
}

export function FileInfo({ info, preview, onChangeFile }: FileInfoProps) {
  const isImage = info.type.startsWith("image/");
  const isVideo = info.type.startsWith("video/");

  return (
    <div className="flex gap-4 items-start p-4 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
      {preview && isImage && (
        <img
          src={preview}
          alt={info.name}
          className="w-20 h-20 object-cover rounded-lg shrink-0"
        />
      )}
      {preview && isVideo && (
        <video
          src={preview}
          className="w-20 h-20 object-cover rounded-lg shrink-0"
          muted
        />
      )}
      {!preview && (
        <div className="w-20 h-20 rounded-lg shrink-0 bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center">
          <svg
            className="w-8 h-8 text-neutral-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
            />
          </svg>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="font-medium truncate">{info.name}</p>
          {onChangeFile && (
            <button
              onClick={onChangeFile}
              className="shrink-0 text-xs text-blue-500 hover:text-blue-600 transition-colors"
            >
              Change file
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-neutral-500">
          <span>{formatSize(info.size)}</span>
          <span>{info.type || "Unknown type"}</span>
          <span>{new Date(info.lastModified).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
}
