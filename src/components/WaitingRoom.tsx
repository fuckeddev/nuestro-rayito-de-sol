"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Heart,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
} from "lucide-react";
import { MATERNITY_FACTS } from "@/data/maternityFacts";
import { getGenderTheme } from "@/lib/theme";
import type { GenderChoice, Wish } from "@/lib/types";
import FactIllustration from "./FactIllustration";
import RayitoSun from "./RayitoSun";

interface WaitingRoomProps {
  participantName: string;
  vote: GenderChoice | null;
  boyCount: number;
  girlCount: number;
  hasIntroVideo: boolean;
  myWishes: Wish[];
  onReplayIntro: () => void;
  onChangeVote: () => void;
  onSendWish: (message: string) => Promise<void>;
}

export default function WaitingRoom({
  participantName,
  vote,
  boyCount,
  girlCount,
  hasIntroVideo,
  myWishes,
  onReplayIntro,
  onChangeVote,
  onSendWish,
}: WaitingRoomProps) {
  const [factIndex, setFactIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const [wishText, setWishText] = useState("");
  const [sendingWish, setSendingWish] = useState(false);
  const [wishSuccess, setWishSuccess] = useState(false);
  const [wishError, setWishError] = useState<string | null>(null);

  const theme = getGenderTheme(vote);
  const currentFact = MATERNITY_FACTS[factIndex];
  const totalVotes = boyCount + girlCount;
  const girlPct = totalVotes > 0 ? Math.round((girlCount / totalVotes) * 100) : 50;
  const boyPct = totalVotes > 0 ? 100 - girlPct : 50;

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setFactIndex((prev) => (prev + 1) % MATERNITY_FACTS.length);
    }, 8500);
    return () => clearInterval(timer);
  }, [paused]);

  function prevFact() {
    setFactIndex((prev) =>
      prev === 0 ? MATERNITY_FACTS.length - 1 : prev - 1
    );
  }

  function nextFact() {
    setFactIndex((prev) => (prev + 1) % MATERNITY_FACTS.length);
  }

  async function handleSubmitWish(e: FormEvent) {
    e.preventDefault();
    const cleaned = wishText.trim();
    if (!cleaned) {
      setWishError("Escribe un mensajito bonito antes de enviarlo.");
      return;
    }
    setWishError(null);
    setSendingWish(true);
    try {
      await onSendWish(cleaned);
      setWishText("");
      setWishSuccess(true);
      setTimeout(() => setWishSuccess(false), 3200);
    } catch (err) {
      setWishError(
        err instanceof Error ? err.message : "No se pudo enviar tu deseo."
      );
    } finally {
      setSendingWish(false);
    }
  }

  return (
    <div className="relative z-10 min-h-screen px-4 py-6 sm:py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Top Rayito Header Card */}
        <header
          className={`sun-glass-card rounded-[2rem] p-5 sm:p-6 animate-fade-slide-up ${theme.ringClass}`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <RayitoSun size="sm" accentGender={vote} mood="happy" />
              <div>
                <p className="font-script text-base text-sun-600 leading-none mb-1">
                  Nuestro Rayito de Sol
                </p>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-cocoa-900">
                  ¡Hola, {participantName}!
                </h1>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-bold ${theme.badgeClass}`}
                  >
                    {theme.emoji} {theme.teamLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-sun-100 border border-sun-300 px-3 py-0.5 text-xs font-bold text-cocoa-800">
                    <span className="h-2 w-2 rounded-full bg-sun-500 animate-ping" />
                    Esperando la cuenta regresiva...
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {hasIntroVideo && (
                <button
                  type="button"
                  onClick={onReplayIntro}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sun-100 hover:bg-sun-200 border border-sun-300 px-3.5 py-2 text-xs font-bold text-cocoa-900 transition"
                >
                  <Film className="w-3.5 h-3.5" />
                  Ver video inicial
                </button>
              )}
              <button
                type="button"
                onClick={onChangeVote}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-sun-50 border border-sun-200 px-3.5 py-2 text-xs font-bold text-cocoa-800 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Cambiar voto
              </button>
            </div>
          </div>

          {/* Live community vote bar */}
          <div className="mt-4 pt-4 border-t border-sun-200/80">
            <div className="flex justify-between text-xs font-bold mb-1.5">
              <span className="text-girl-700">
                🎀 Niña: {girlCount} ({girlPct}%)
              </span>
              <span className="text-cocoa-700">
                {totalVotes} {totalVotes === 1 ? "voto" : "votos"} en vivo
              </span>
              <span className="text-boy-700">
                ({boyPct}%) {boyCount} :Niño 🧸
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-sun-100">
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
        </header>

        {/* Animated Maternity Fun Facts Carousel */}
        <section
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="sun-glass-card rounded-[2rem] p-6 sm:p-8 relative overflow-hidden animate-fade-slide-up"
        >
          <div className="flex items-center justify-between gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sun-100 border border-sun-300 px-3 py-1 text-xs font-bold text-cocoa-800">
              <Sparkles className="w-3.5 h-3.5 text-sun-600" />
              Dato curioso de maternidad · {factIndex + 1}/{MATERNITY_FACTS.length}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${theme.badgeClass}`}
            >
              {currentFact.tag}
            </span>
          </div>

          <div
            key={currentFact.id}
            className="flex flex-col sm:flex-row items-center gap-6 animate-fade-slide-up"
          >
            <div className="shrink-0 flex items-center justify-center rounded-3xl bg-sun-100/70 border border-sun-200 p-4">
              <FactIllustration type={currentFact.illustration} />
            </div>

            <div className="text-center sm:text-left space-y-2.5 flex-1">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-cocoa-900 leading-snug">
                {currentFact.title}
              </h2>
              <p className="text-sm sm:text-base text-cocoa-700 leading-relaxed">
                {currentFact.description}
              </p>
              <p
                className={`rounded-2xl border px-4 py-2.5 text-xs sm:text-sm font-semibold ${theme.softPanelClass}`}
              >
                💛 <span className="font-bold">Consejito:</span> {currentFact.tip}
              </p>
            </div>
          </div>

          {/* Controls + Dots */}
          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={prevFact}
              className="rounded-full bg-sun-100 hover:bg-sun-200 border border-sun-300 p-2 text-cocoa-900 transition"
              aria-label="Dato anterior"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {MATERNITY_FACTS.map((fact, idx) => (
                <button
                  key={fact.id}
                  type="button"
                  onClick={() => setFactIndex(idx)}
                  aria-label={`Ver dato ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all ${
                    idx === factIndex
                      ? "w-6 bg-sun-500"
                      : "w-2.5 bg-sun-200 hover:bg-sun-300"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={nextFact}
              className="rounded-full bg-sun-100 hover:bg-sun-200 border border-sun-300 p-2 text-cocoa-900 transition"
              aria-label="Siguiente dato"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </section>

        {/* Wishes Input Box for Parents */}
        <section className="sun-glass-card rounded-[2rem] p-6 sm:p-8 animate-fade-slide-up">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sun-100 border border-sun-300 text-sun-600">
              <Heart className="w-5 h-5 fill-sun-400 text-sun-600" />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-cocoa-900">
                Déjale un mensaje de amor a los papás
              </h2>
              <p className="text-xs sm:text-sm text-cocoa-700">
                Tus buenos deseos les llegarán en vivo con tu nombre ({participantName}).
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmitWish} className="mt-4 space-y-3">
            <textarea
              rows={3}
              maxLength={500}
              value={wishText}
              onChange={(e) => setWishText(e.target.value)}
              placeholder="Ej. ¡Que este rayito de sol llene su hogar de alegría y abrazos infinitos! ☀️💛"
              className="w-full rounded-2xl border-2 border-sun-200 bg-white/95 p-4 text-sm sm:text-base text-cocoa-900 placeholder:text-cocoa-700/45 focus:border-sun-500 focus:outline-none focus:ring-4 focus:ring-sun-200/60 transition resize-none"
            />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs font-semibold text-cocoa-700">
                {wishText.length}/500 caracteres
              </span>

              <button
                type="submit"
                disabled={sendingWish}
                className={`rounded-2xl px-6 py-3 font-display text-base font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60 ${
                  vote ? theme.accentButtonClass : "sun-button-primary"
                }`}
              >
                {sendingWish ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Enviar buen deseo
                  </>
                )}
              </button>
            </div>

            {wishError && (
              <p className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700">
                {wishError}
              </p>
            )}

            {wishSuccess && (
              <p className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-bold text-emerald-700 animate-fade-slide-up">
                ✨ ¡Tu mensaje fue enviado con mucho cariño a los papás!
              </p>
            )}
          </form>

          {myWishes.length > 0 && (
            <div className="mt-5 pt-4 border-t border-sun-200/80">
              <p className="text-xs font-bold text-cocoa-800 mb-2">
                Tus mensajes enviados ({myWishes.length}):
              </p>
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {myWishes.map((w) => (
                  <div
                    key={w.id}
                    className="rounded-2xl bg-sun-50/90 border border-sun-200 px-4 py-2.5 text-sm text-cocoa-800"
                  >
                    “{w.message}”
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
