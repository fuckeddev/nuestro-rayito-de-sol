"use client";

import type { GenderChoice } from "@/lib/types";

interface SunnyBackdropProps {
  accentGender?: GenderChoice | null;
}

export default function SunnyBackdrop({ accentGender = null }: SunnyBackdropProps) {
  const accentBalloonA =
    accentGender === "girl"
      ? "#F8BBD0"
      : accentGender === "boy"
        ? "#B6DDF8"
        : "#FCEEA8";

  const accentBalloonB =
    accentGender === "girl"
      ? "#FDE6EE"
      : accentGender === "boy"
        ? "#E6F4FD"
        : "#FADF73";

  const softGlowClass =
    accentGender === "girl"
      ? "bg-girl-200/25"
      : accentGender === "boy"
        ? "bg-boy-200/25"
        : "bg-sun-200/35";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      {/* Dominant warm Rayito de Sol ambient gradients */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 10%, #FEF8DA 0%, #FFFDF4 55%, #FEF5C8 100%)",
        }}
      />

      {/* Subtle pastel accent corner wash when user chooses or reveal completes */}
      <div
        className={`absolute -bottom-24 -right-24 h-96 w-96 rounded-full blur-3xl transition-colors duration-700 ${softGlowClass}`}
      />
      <div
        className={`absolute -top-24 -left-24 h-80 w-80 rounded-full blur-3xl transition-colors duration-700 ${softGlowClass}`}
      />

      {/* Left pastel balloon cluster (inspired by photo 1 & 2) */}
      <svg
        viewBox="0 0 220 260"
        className="absolute -left-6 sm:-left-8 top-2 sm:top-6 w-28 sm:w-52 opacity-65 sm:opacity-80 balloon-float-1"
      >
        <circle cx="62" cy="70" r="46" fill="#FCEEA8" />
        <circle cx="118" cy="52" r="38" fill="#FFFDF4" stroke="#FCEEA8" strokeWidth="3" />
        <circle cx="145" cy="105" r="32" fill="#FADF73" opacity="0.88" />
        <circle cx="88" cy="128" r="35" fill={accentBalloonA} opacity="0.85" />
        <circle cx="48" cy="145" r="24" fill="#F5C242" opacity="0.65" />
        <circle cx="122" cy="155" r="22" fill={accentBalloonB} />
        <ellipse cx="48" cy="52" rx="10" ry="6" fill="#FFFDF4" opacity="0.65" transform="rotate(-28 48 52)" />
        <ellipse cx="106" cy="36" rx="8" ry="4.5" fill="#FFFFFF" opacity="0.8" transform="rotate(-25 106 36)" />
      </svg>

      {/* Right pastel balloon cluster */}
      <svg
        viewBox="0 0 220 260"
        className="absolute -right-6 sm:-right-8 top-4 sm:top-10 w-28 sm:w-52 opacity-65 sm:opacity-80 balloon-float-2"
      >
        <circle cx="155" cy="74" r="45" fill="#FADF73" opacity="0.85" />
        <circle cx="100" cy="56" r="36" fill="#FFFDF4" stroke="#F5C242" strokeWidth="2.5" />
        <circle cx="78" cy="112" r="30" fill={accentBalloonA} opacity="0.85" />
        <circle cx="132" cy="134" r="34" fill="#FCEEA8" />
        <circle cx="170" cy="146" r="24" fill={accentBalloonB} />
        <ellipse cx="142" cy="56" rx="10" ry="5" fill="#FFFDF4" opacity="0.6" transform="rotate(-20 142 56)" />
      </svg>

      {/* Bottom delicate sparkles & sunflower petals */}
      <svg
        viewBox="0 0 120 120"
        className="hidden sm:block absolute bottom-10 left-10 w-20 opacity-55 balloon-float-3"
      >
        <path
          d="M60 12 L68 48 L104 60 L68 72 L60 108 L52 72 L16 60 L52 48 Z"
          fill="#F5C242"
          opacity="0.45"
        />
      </svg>

      <svg
        viewBox="0 0 120 120"
        className="hidden sm:block absolute bottom-16 right-12 w-16 opacity-60 balloon-float-1"
      >
        <path
          d="M60 18 L66 50 L98 60 L66 70 L60 102 L54 70 L22 60 L54 50 Z"
          fill={accentBalloonA}
        />
      </svg>
    </div>
  );
}
