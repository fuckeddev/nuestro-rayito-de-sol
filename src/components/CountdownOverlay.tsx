"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import RayitoSun from "./RayitoSun";

interface CountdownOverlayProps {
  endsAt: string;
  durationSeconds: number;
  onCountdownComplete: () => Promise<void>;
}

export default function CountdownOverlay({
  endsAt,
  durationSeconds,
  onCountdownComplete,
}: CountdownOverlayProps) {
  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    const diff = new Date(endsAt).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / 1000));
  });
  const finalizedRef = useRef(false);

  useEffect(() => {
    finalizedRef.current = false;

    const tick = () => {
      const remainingMs = new Date(endsAt).getTime() - Date.now();
      const nextSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
      setSecondsLeft(nextSeconds);

      if (remainingMs <= 0 && !finalizedRef.current) {
        finalizedRef.current = true;
        void onCountdownComplete();
      }
    };

    tick();
    const interval = setInterval(tick, 200);
    return () => clearInterval(interval);
  }, [endsAt, onCountdownComplete]);

  // Also trigger a safety retry every 1.2s once at 0 in case of tiny client-server clock offset
  useEffect(() => {
    if (secondsLeft > 0) return;
    const retry = setInterval(() => {
      void onCountdownComplete();
    }, 1200);
    return () => clearInterval(retry);
  }, [secondsLeft, onCountdownComplete]);

  const progress = Math.min(
    1,
    Math.max(0, secondsLeft / Math.max(1, durationSeconds))
  );
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="fixed inset-0 z-40 h-[100dvh] overflow-y-auto flex items-center justify-center bg-gradient-to-b from-sun-100/95 via-sun-50/95 to-sun-200/95 backdrop-blur-md px-4 py-6">
      <div className="w-full max-w-md sun-glass-card rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-10 text-center animate-fade-slide-up my-auto">
        <div className="flex justify-center mb-3">
          <RayitoSun size="md" mood="countdown" />
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-sun-200/80 px-4 py-1 text-xs font-bold text-cocoa-900 mb-3">
          <Sparkles className="w-3.5 h-3.5 text-sun-600" />
          ¡Llegó el gran momento!
        </span>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-cocoa-900 mb-5 sm:mb-6">
          Nuestro Rayito de Sol se revela en...
        </h1>

        <div className="relative mx-auto flex h-40 w-40 sm:h-48 sm:w-48 items-center justify-center mb-5 sm:mb-6">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="#FCEEA8"
              strokeWidth="12"
            />
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="#E5A229"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-300 ease-linear"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-5xl sm:text-6xl font-bold text-cocoa-900 tabular-nums animate-pulse-soft">
              {secondsLeft}
            </span>
            <span className="text-xs font-bold uppercase tracking-widest text-cocoa-700">
              {secondsLeft === 1 ? "segundo" : "segundos"}
            </span>
          </div>
        </div>

        <p className="text-sm font-semibold text-cocoa-700">
          {secondsLeft === 0
            ? "✨ ¡Abriendo la sorpresa para todos! ✨"
            : "Prepárate... ¡ya casi conocemos la respuesta!"}
        </p>
      </div>
    </div>
  );
}
