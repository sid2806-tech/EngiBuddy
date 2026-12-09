import React from "react";

export function EngiBuddyLogo({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 shadow-sm shadow-blue-600/30">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 7.5L12 3.5L20 7.5L12 11.5L4 7.5Z"
            fill="white"
            fillOpacity="0.95"
          />
          <path
            d="M6.5 10.5V15.5C6.5 17.5 9 19 12 19C15 19 17.5 17.5 17.5 15.5V10.5L12 13.2L6.5 10.5Z"
            fill="white"
            fillOpacity="0.82"
          />
          <circle cx="19" cy="14" r="2.75" fill="#F97316" />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
            Engi<span className="text-blue-600 dark:text-blue-400">Buddy</span>
          </span>
          <span className="text-[10px] font-semibold tracking-wider text-orange-500 uppercase">
            Study Companion
          </span>
        </div>
      )}
    </div>
  );
}
