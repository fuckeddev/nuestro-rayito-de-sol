"use client";

import type { GenderChoice } from "@/lib/types";

interface RayitoSunProps {
  size?: "sm" | "md" | "lg";
  accentGender?: GenderChoice | null;
  mood?: "happy" | "excited" | "countdown";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "w-14 h-14 sm:w-[72px] sm:h-[72px]",
  md: "w-20 h-20 sm:w-[116px] sm:h-[116px]",
  lg: "w-28 h-28 sm:w-44 sm:h-44",
};

export default function RayitoSun({
  size = "md",
  accentGender = null,
  mood = "happy",
  className = "",
}: RayitoSunProps) {
  const cheekColor =
    accentGender === "girl"
      ? "#F092B3"
      : accentGender === "boy"
        ? "#7BBCEB"
        : "#F4978E";

  const auraClass =
    accentGender === "girl"
      ? "bg-girl-200/40"
      : accentGender === "boy"
        ? "bg-boy-200/40"
        : "bg-sun-300/45";

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none shrink-0 ${SIZE_CLASSES[size]} ${className}`}
    >
      {/* Soft glowing halo */}
      <div
        className={`absolute inset-2 rounded-full blur-xl animate-pulse-soft ${auraClass}`}
      />

      <svg
        viewBox="0 0 180 180"
        className="relative z-10 w-full h-full drop-shadow-[0_10px_18px_rgba(229,162,41,0.28)]"
        aria-label="Rayito de Sol sonriente"
      >
        {/* Rotating sun rays */}
        <g className="origin-center animate-spin-slow" style={{ transformOrigin: "90px 90px" }}>
          {Array.from({ length: 16 }).map((_, index) => {
            const angle = index * 22.5;
            const isLong = index % 2 === 0;
            return (
              <rect
                key={index}
                x={86.5}
                y={isLong ? 6 : 13}
                width={7}
                height={isLong ? 22 : 15}
                rx={3.5}
                fill={isLong ? "#F5C242" : "#FADF73"}
                transform={`rotate(${angle} 90 90)`}
              />
            );
          })}
        </g>

        {/* Sun core */}
        <defs>
          <radialGradient id="sunFaceGrad" cx="42%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFF7B8" />
            <stop offset="55%" stopColor="#FCE072" />
            <stop offset="100%" stopColor="#F5C242" />
          </radialGradient>
        </defs>

        <circle
          cx="90"
          cy="90"
          r="52"
          fill="url(#sunFaceGrad)"
          stroke="#E5A229"
          strokeWidth="3"
        />

        {/* Soft highlight */}
        <ellipse
          cx="73"
          cy="66"
          rx="14"
          ry="7"
          fill="#FFFDF4"
          opacity="0.45"
          transform="rotate(-22 73 66)"
        />

        {/* Rosy cheeks */}
        <ellipse cx="66" cy="96" rx="7.5" ry="4.5" fill={cheekColor} opacity="0.72" />
        <ellipse cx="114" cy="96" rx="7.5" ry="4.5" fill={cheekColor} opacity="0.72" />

        {/* Eyes */}
        {mood === "excited" ? (
          <>
            <path
              d="M 67 86 Q 73 79 79 86"
              fill="none"
              stroke="#4A3520"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M 101 86 Q 107 79 113 86"
              fill="none"
              stroke="#4A3520"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="73" cy="84" r="4.5" fill="#4A3520" />
            <circle cx="71.5" cy="82.5" r="1.5" fill="#FFFDF4" />
            <circle cx="107" cy="84" r="4.5" fill="#4A3520" />
            <circle cx="105.5" cy="82.5" r="1.5" fill="#FFFDF4" />
          </>
        )}

        {/* Smile */}
        {mood === "countdown" ? (
          <ellipse cx="90" cy="100" rx="7" ry="8" fill="#4A3520" />
        ) : mood === "excited" ? (
          <path
            d="M 76 96 Q 90 113 104 96 Z"
            fill="#4A3520"
            stroke="#4A3520"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        ) : (
          <path
            d="M 78 96 Q 90 107 102 96"
            fill="none"
            stroke="#4A3520"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        )}
      </svg>
    </div>
  );
}
