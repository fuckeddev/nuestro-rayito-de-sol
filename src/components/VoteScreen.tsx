"use client";

import { useState } from "react";
import { Check, Loader2, Sparkles } from "lucide-react";
import type { GenderChoice } from "@/lib/types";
import RayitoSun from "./RayitoSun";

interface VoteScreenProps {
  participantName: string;
  currentVote: GenderChoice | null;
  boyCount: number;
  girlCount: number;
  onVote: (choice: GenderChoice) => Promise<void>;
}

export default function VoteScreen({
  participantName,
  currentVote,
  boyCount,
  girlCount,
  onVote,
}: VoteScreenProps) {
  const [loadingChoice, setLoadingChoice] = useState<GenderChoice | null>(null);
  const [error, setError] = useState<string | null>(null);

  const totalVotes = boyCount + girlCount;
  const girlPct = totalVotes > 0 ? Math.round((girlCount / totalVotes) * 100) : 50;
  const boyPct = totalVotes > 0 ? 100 - girlPct : 50;

  async function handleSelect(choice: GenderChoice) {
    setError(null);
    setLoadingChoice(choice);
    try {
      await onVote(choice);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No pudimos guardar tu voto."
      );
    } finally {
      setLoadingChoice(null);
    }
  }

  return (
    <div className="relative z-10 min-h-[100dvh] flex flex-col items-center justify-center px-3.5 py-6 pb-24 sm:px-4 sm:py-10 sm:pb-12">
      <div className="w-full max-w-2xl sun-glass-card rounded-[1.75rem] sm:rounded-[2rem] p-5 sm:p-9 text-center animate-fade-slide-up">
        <div className="flex justify-center mb-2.5 sm:mb-3">
          <RayitoSun size="md" accentGender={currentVote} mood="excited" />
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-sun-100 border border-sun-300 px-3.5 py-1 text-xs font-bold text-cocoa-800 mb-2.5 max-w-full break-words">
          <Sparkles className="w-3.5 h-3.5 text-sun-600 shrink-0" />
          ¡Hola, {participantName}!
        </span>

        <h1 className="font-display text-2xl sm:text-4xl font-bold text-cocoa-900 mb-2">
          ¿Qué crees que viene en camino?
        </h1>
        <p className="text-sm sm:text-base text-cocoa-700 mb-5 sm:mb-7 max-w-md mx-auto">
          Elige tu corazonada para{" "}
          <span className="font-bold text-cocoa-900">Nuestro Rayito de Sol</span>.
          ¡Después te espera un video especial!
        </p>

        {error && (
          <p className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3 sm:gap-5 mb-5 sm:mb-7">
          {/* Girl Pastel Pink Button */}
          <button
            type="button"
            disabled={loadingChoice !== null}
            onClick={() => handleSelect("girl")}
            className={`group relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 p-4 sm:p-6 text-center transition-all duration-200 active:scale-[0.98] sm:hover:-translate-y-1 sm:hover:shadow-xl disabled:opacity-65 ${
              currentVote === "girl"
                ? "border-girl-400 bg-gradient-to-br from-girl-100 via-girl-200/80 to-sun-100 shadow-lg shadow-girl-200/60 ring-4 ring-girl-200"
                : "border-girl-200 bg-gradient-to-br from-girl-50 via-girl-100/90 to-sun-50 hover:border-girl-300"
            }`}
          >
            {currentVote === "girl" && (
              <span className="absolute top-2 right-2 inline-flex items-center gap-0.5 rounded-full bg-white/90 px-2 py-0.5 text-[10px] sm:text-xs font-bold text-girl-700 shadow-sm">
                <Check className="w-3 h-3" /> Elegido
              </span>
            )}
            <div className="mx-auto mb-2.5 sm:mb-3 flex h-14 w-14 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-white/85 shadow-inner text-3xl sm:text-4xl group-hover:scale-110 transition-transform">
              {loadingChoice === "girl" ? (
                <Loader2 className="w-7 h-7 sm:w-8 sm:h-8 animate-spin text-girl-700" />
              ) : (
                "🎀"
              )}
            </div>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-girl-700 leading-tight mb-1">
              ¡Creo que es Niña!
            </h2>
            <p className="text-[11px] sm:text-xs font-semibold text-girl-700/80">
              Rosado Pastel · {girlCount}{" "}
              {girlCount === 1 ? "voto" : "votos"}
            </p>
          </button>

          {/* Boy Pastel Blue Button */}
          <button
            type="button"
            disabled={loadingChoice !== null}
            onClick={() => handleSelect("boy")}
            className={`group relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 p-4 sm:p-6 text-center transition-all duration-200 active:scale-[0.98] sm:hover:-translate-y-1 sm:hover:shadow-xl disabled:opacity-65 ${
              currentVote === "boy"
                ? "border-boy-400 bg-gradient-to-br from-boy-100 via-boy-200/80 to-sun-100 shadow-lg shadow-boy-200/60 ring-4 ring-boy-200"
                : "border-boy-200 bg-gradient-to-br from-boy-50 via-boy-100/90 to-sun-50 hover:border-boy-300"
            }`}
          >
            {currentVote === "boy" && (
              <span className="absolute top-2 right-2 inline-flex items-center gap-0.5 rounded-full bg-white/90 px-2 py-0.5 text-[10px] sm:text-xs font-bold text-boy-700 shadow-sm">
                <Check className="w-3 h-3" /> Elegido
              </span>
            )}
            <div className="mx-auto mb-2.5 sm:mb-3 flex h-14 w-14 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-white/85 shadow-inner text-3xl sm:text-4xl group-hover:scale-110 transition-transform">
              {loadingChoice === "boy" ? (
                <Loader2 className="w-7 h-7 sm:w-8 sm:h-8 animate-spin text-boy-700" />
              ) : (
                "🧸"
              )}
            </div>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-boy-700 leading-tight mb-1">
              ¡Creo que es Niño!
            </h2>
            <p className="text-[11px] sm:text-xs font-semibold text-boy-700/80">
              Azul Pastel · {boyCount}{" "}
              {boyCount === 1 ? "voto" : "votos"}
            </p>
          </button>
        </div>

        {/* Live Team Balance */}
        <div className="rounded-2xl bg-sun-50/90 border border-sun-200 p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-bold mb-2">
            <span className="text-girl-700">🎀 Niña ({girlPct}%)</span>
            <span className="text-cocoa-700">
              {totalVotes} {totalVotes === 1 ? "voto" : "votos"}
            </span>
            <span className="text-boy-700">({boyPct}%) Niño 🧸</span>
          </div>
          <div className="h-3 w-full rounded-full overflow-hidden flex bg-sun-100">
            <div
              className="bg-girl-300 transition-all duration-500"
              style={{ width: `${girlPct}%` }}
            />
            <div
              className="bg-boy-300 transition-all duration-500"
              style={{ width: `${boyPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
