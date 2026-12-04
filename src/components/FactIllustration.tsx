"use client";

import type { IllustrationType } from "@/data/maternityFacts";

interface FactIllustrationProps {
  type: IllustrationType;
}

export default function FactIllustration({ type }: FactIllustrationProps) {
  switch (type) {
    case "heartbeat":
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 animate-heartbeat">
          <circle cx="60" cy="60" r="50" fill="#FEF8DA" stroke="#F5C242" strokeWidth="3" />
          <path
            d="M60 88 C60 88 28 68 28 47 C28 36 37 29 46 29 C53 29 58 33 60 38 C62 33 67 29 74 29 C83 29 92 36 92 47 C92 68 60 88 60 88 Z"
            fill="#F4978E"
            stroke="#E57373"
            strokeWidth="2.5"
          />
          <path
            d="M35 58 L48 58 L54 44 L62 71 L68 54 L73 58 L86 58"
            fill="none"
            stroke="#FFFDF4"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "voice":
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 animate-pulse-soft">
          <circle cx="60" cy="60" r="50" fill="#FEF8DA" stroke="#F5C242" strokeWidth="3" />
          <circle cx="44" cy="60" r="14" fill="#FADF73" stroke="#E5A229" strokeWidth="2.5" />
          <path d="M64 46 Q74 60 64 74" fill="none" stroke="#E5A229" strokeWidth="4" strokeLinecap="round" />
          <path d="M74 37 Q89 60 74 83" fill="none" stroke="#F5C242" strokeWidth="4" strokeLinecap="round" />
          <path d="M84 29 Q103 60 84 91" fill="none" stroke="#F8BBD0" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case "footprints":
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 animate-wiggle-soft">
          <circle cx="60" cy="60" r="50" fill="#FEF8DA" stroke="#F5C242" strokeWidth="3" />
          {/* Left tiny foot */}
          <ellipse cx="44" cy="66" rx="11" ry="16" fill="#F5C242" transform="rotate(-12 44 66)" />
          <circle cx="35" cy="44" r="3.5" fill="#E5A229" />
          <circle cx="42" cy="42" r="3" fill="#E5A229" />
          <circle cx="49" cy="44" r="2.7" fill="#E5A229" />
          {/* Right tiny foot */}
          <ellipse cx="75" cy="62" rx="11" ry="16" fill="#FADF73" stroke="#E5A229" strokeWidth="2" transform="rotate(12 75 62)" />
          <circle cx="71" cy="40" r="2.7" fill="#E5A229" />
          <circle cx="78" cy="39" r="3" fill="#E5A229" />
          <circle cx="85" cy="41" r="3.5" fill="#E5A229" />
        </svg>
      );

    case "taste":
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 animate-float-slow">
          <circle cx="60" cy="60" r="50" fill="#FEF8DA" stroke="#F5C242" strokeWidth="3" />
          <circle cx="60" cy="66" r="22" fill="#F8BBD0" stroke="#F092B3" strokeWidth="2.5" />
          <path d="M60 44 C64 32 74 30 78 36 C71 42 66 44 60 44 Z" fill="#81C784" />
          <circle cx="52" cy="62" r="2.5" fill="#FFFDF4" />
          <circle cx="66" cy="60" r="2.5" fill="#FFFDF4" />
          <circle cx="60" cy="72" r="2.5" fill="#FFFDF4" />
        </svg>
      );

    case "dreams":
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 animate-float-slow">
          <circle cx="60" cy="60" r="50" fill="#FEF8DA" stroke="#F5C242" strokeWidth="3" />
          <path
            d="M66 32 C48 34 36 49 38 66 C40 82 54 92 70 89 C58 84 52 72 54 58 C55 46 60 38 66 32 Z"
            fill="#F5C242"
            stroke="#E5A229"
            strokeWidth="2.5"
          />
          <path d="M80 38 L83 45 L90 48 L83 51 L80 58 L77 51 L70 48 L77 45 Z" fill="#B6DDF8" />
          <path d="M74 66 L76 71 L81 73 L76 75 L74 80 L72 75 L67 73 L72 71 Z" fill="#F8BBD0" />
        </svg>
      );

    case "kicks":
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 animate-pulse-soft">
          <circle cx="60" cy="60" r="50" fill="#FEF8DA" stroke="#F5C242" strokeWidth="3" />
          <circle cx="60" cy="62" r="26" fill="#FCEEA8" stroke="#E5A229" strokeWidth="2.5" />
          <path d="M40 38 Q30 28 45 24" fill="none" stroke="#F092B3" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M84 40 Q94 30 82 22" fill="none" stroke="#7BBCEB" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="52" cy="58" r="3" fill="#4A3520" />
          <circle cx="68" cy="58" r="3" fill="#4A3520" />
          <path d="M53 68 Q60 75 67 68" fill="none" stroke="#4A3520" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case "hiccups":
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 animate-bounce">
          <circle cx="60" cy="60" r="50" fill="#FEF8DA" stroke="#F5C242" strokeWidth="3" />
          <circle cx="48" cy="70" r="10" fill="#B6DDF8" opacity="0.8" />
          <circle cx="65" cy="54" r="14" fill="#FADF73" stroke="#E5A229" strokeWidth="2.5" />
          <circle cx="78" cy="36" r="8" fill="#F8BBD0" opacity="0.85" />
        </svg>
      );

    case "smile":
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 animate-pulse-soft">
          <circle cx="60" cy="60" r="50" fill="#FEF8DA" stroke="#F5C242" strokeWidth="3" />
          <circle cx="60" cy="60" r="30" fill="#FADF73" stroke="#E5A229" strokeWidth="2.5" />
          <path d="M46 54 Q50 48 54 54" fill="none" stroke="#4A3520" strokeWidth="3" strokeLinecap="round" />
          <path d="M66 54 Q70 48 74 54" fill="none" stroke="#4A3520" strokeWidth="3" strokeLinecap="round" />
          <path d="M46 67 Q60 80 74 67" fill="none" stroke="#4A3520" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="44" cy="63" r="4" fill="#F8BBD0" />
          <circle cx="76" cy="63" r="4" fill="#F8BBD0" />
        </svg>
      );

    case "superpower":
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 animate-float-slow">
          <circle cx="60" cy="60" r="50" fill="#FEF8DA" stroke="#F5C242" strokeWidth="3" />
          <path
            d="M60 24 L70 46 L94 49 L76 66 L81 90 L60 78 L39 90 L44 66 L26 49 L50 46 Z"
            fill="#F5C242"
            stroke="#E5A229"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="60" cy="60" r="10" fill="#FFFDF4" />
        </svg>
      );

    case "lullaby":
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 animate-wiggle-soft">
          <circle cx="60" cy="60" r="50" fill="#FEF8DA" stroke="#F5C242" strokeWidth="3" />
          <path d="M48 75 V38 L78 32 V69" fill="none" stroke="#E5A229" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="42" cy="76" r="8" fill="#F5C242" />
          <circle cx="72" cy="70" r="8" fill="#F092B3" />
        </svg>
      );

    case "sunlight":
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 animate-spin-slow">
          <circle cx="60" cy="60" r="50" fill="#FEF8DA" stroke="#F5C242" strokeWidth="3" />
          {Array.from({ length: 12 }).map((_, i) => (
            <rect
              key={i}
              x="57.5"
              y="18"
              width="5"
              height="14"
              rx="2.5"
              fill="#F5C242"
              transform={`rotate(${i * 30} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="22" fill="#FADF73" stroke="#E5A229" strokeWidth="2.5" />
        </svg>
      );

    case "cells":
    default:
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 animate-pulse-soft">
          <circle cx="60" cy="60" r="50" fill="#FEF8DA" stroke="#F5C242" strokeWidth="3" />
          <circle cx="47" cy="60" r="18" fill="#F8BBD0" opacity="0.85" />
          <circle cx="73" cy="60" r="18" fill="#B6DDF8" opacity="0.85" />
          <circle cx="60" cy="60" r="11" fill="#F5C242" />
        </svg>
      );
  }
}
