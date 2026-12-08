"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Film, Sparkles, VolumeX } from "lucide-react";
import type { GenderChoice } from "@/lib/types";
import { getGenderTheme } from "@/lib/theme";
import { enforceMutedVideo } from "@/lib/video";
import RayitoSun from "./RayitoSun";

interface IntroVideoModalProps {
  videoUrl: string | null;
  participantName: string;
  vote: GenderChoice | null;
  onContinue: () => void;
}

export default function IntroVideoModal({
  videoUrl,
  participantName,
  vote,
  onContinue,
}: IntroVideoModalProps) {
  const [ended, setEnded] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const theme = getGenderTheme(vote);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    enforceMutedVideo(video);
    void video.play().catch(() => {});
  }, [videoUrl]);

  return (
    <div className="relative z-10 min-h-[100dvh] flex flex-col items-center justify-center px-3.5 py-6 pb-24 sm:px-4 sm:py-8 sm:pb-10">
      <div
        className={`w-full max-w-2xl sun-glass-card rounded-[1.75rem] sm:rounded-[2rem] p-5 sm:p-8 text-center animate-fade-slide-up ${theme.ringClass}`}
      >
        <div className="flex items-center justify-center gap-2 mb-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold max-w-full break-words ${theme.badgeClass}`}
          >
            {theme.emoji} {participantName} · {theme.teamLabel}
          </span>
        </div>

        <h1 className="font-display text-xl sm:text-3xl font-bold text-cocoa-900 mb-2">
          Un mensajito especial antes de la espera
        </h1>
        <p className="text-xs sm:text-sm text-cocoa-700 mb-4 sm:mb-5">
          Disfruta este video mientras nos preparamos para el gran momento de{" "}
          <span className="font-bold">Nuestro Rayito de Sol</span>.
        </p>

        {videoUrl ? (
          <div className="mb-5">
            <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-sun-300 bg-cocoa-900/95 shadow-lg">
              <video
                ref={videoRef}
                key={videoUrl}
                src={videoUrl}
                controls
                autoPlay
                muted
                playsInline
                preload="metadata"
                onLoadedMetadata={(e) => enforceMutedVideo(e.currentTarget)}
                onPlay={(e) => enforceMutedVideo(e.currentTarget)}
                onVolumeChange={(e) => enforceMutedVideo(e.currentTarget)}
                onEnded={() => setEnded(true)}
                className="w-full max-h-[55dvh] mx-auto rounded-2xl object-contain"
              />
            </div>
            <p className="mt-2 inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold text-cocoa-700/80">
              <VolumeX className="w-3.5 h-3.5 text-sun-600 shrink-0" />
              Video sin sonido · Si no inicia automáticamente en tu celular, toca ▶.
            </p>
          </div>
        ) : (
          <div className="rounded-3xl border-2 border-dashed border-sun-300 bg-sun-100/70 px-5 py-9 sm:px-6 sm:py-12 mb-5 flex flex-col items-center gap-3">
            <RayitoSun size="md" accentGender={vote} mood="happy" />
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-cocoa-800">
              <Film className="w-4 h-4 text-sun-600 shrink-0" />
              El anfitrión aún no ha cargado el video inicial
            </div>
            <p className="text-xs text-cocoa-700 max-w-sm">
              ¡No pasa nada! Puedes pasar directo a la sala de espera para leer
              curiosidades y dejarle un mensaje bonito a los papás.
            </p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={onContinue}
            className={`w-full sm:w-auto min-h-[48px] rounded-2xl px-7 py-3.5 font-display text-base sm:text-lg font-semibold flex items-center justify-center gap-2 transition ${
              ended
                ? theme.accentButtonClass
                : "sun-button-primary"
            }`}
          >
            {ended ? (
              <>
                <Sparkles className="w-5 h-5" />
                ¡Ir a la sala de espera!
              </>
            ) : (
              <>
                Continuar a la sala de espera
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
