"use client";

import { useEffect, useState, type FormEvent } from "react";
import confetti from "canvas-confetti";
import { Film, Heart, Loader2, MessageCircleHeart, PartyPopper, Send, Sparkles } from "lucide-react";
import { getGenderTheme } from "@/lib/theme";
import type { GenderChoice, Wish } from "@/lib/types";
import RayitoSun from "./RayitoSun";
import WishesBookModal from "./WishesBookModal";

interface RevealScreenProps {
  participantName: string;
  userVote: GenderChoice | null;
  revealedGender: GenderChoice;
  revealVideoUrl: string | null;
  boyCount: number;
  girlCount: number;
  wishes: Wish[];
  onSendWish: (message: string) => Promise<void>;
}

export default function RevealScreen({
  participantName,
  userVote,
  revealedGender,
  revealVideoUrl,
  boyCount,
  girlCount,
  wishes,
  onSendWish,
}: RevealScreenProps) {
  const revealedTheme = getGenderTheme(revealedGender);
  const guessedRight = userVote !== null && userVote === revealedGender;
  const missedGuess = userVote !== null && userVote !== revealedGender;
  const visibleWishesCount = wishes.filter((w) => !w.is_hidden).length;

  const [wishText, setWishText] = useState("");
  const [sendingWish, setSendingWish] = useState(false);
  const [wishSent, setWishSent] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);

  const totalVotes = boyCount + girlCount;
  const winnersCount = revealedGender === "boy" ? boyCount : girlCount;
  const winnersPct =
    totalVotes > 0 ? Math.round((winnersCount / totalVotes) * 100) : 0;

  function fireCelebrationConfetti() {
    const colors = revealedTheme.confettiColors;
    confetti({
      particleCount: 95,
      spread: 80,
      origin: { y: 0.55 },
      colors,
    });
    setTimeout(() => {
      confetti({
        particleCount: 65,
        angle: 60,
        spread: 60,
        origin: { x: 0.1, y: 0.65 },
        colors,
      });
      confetti({
        particleCount: 65,
        angle: 120,
        spread: 60,
        origin: { x: 0.9, y: 0.65 },
        colors,
      });
    }, 280);
  }

  useEffect(() => {
    if (guessedRight || userVote === null) {
      fireCelebrationConfetti();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealedGender, guessedRight]);

  async function handleWishSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = wishText.trim();
    if (!trimmed) return;
    setSendingWish(true);
    try {
      await onSendWish(trimmed);
      setWishText("");
      setWishSent(true);
      setTimeout(() => setWishSent(false), 3000);
    } finally {
      setSendingWish(false);
    }
  }

  return (
    <div className="relative z-10 min-h-[100dvh] px-3.5 py-6 pb-28 sm:px-4 sm:py-12 sm:pb-14">
      <div className="mx-auto max-w-3xl space-y-5 sm:space-y-6">
        {/* Main Reveal Card */}
        <section
          className={`sun-glass-card rounded-[1.75rem] sm:rounded-[2.25rem] p-5 sm:p-10 text-center animate-fade-slide-up ${revealedTheme.ringClass}`}
        >
          <div className="flex justify-center mb-3">
            <RayitoSun size="lg" accentGender={revealedGender} mood="excited" />
          </div>

          <p className="font-script text-xl sm:text-2xl text-sun-600 mb-1">
            Nuestro Rayito de Sol es...
          </p>

          <div
            className={`mx-auto max-w-full inline-flex items-center justify-center gap-2 sm:gap-2.5 rounded-full border-2 px-4 sm:px-6 py-2 sm:py-2.5 font-display text-2xl sm:text-5xl font-bold shadow-sm my-3 ${revealedTheme.cardClass}`}
          >
            <span>{revealedTheme.emoji}</span>
            <span>¡ES {revealedTheme.label.toUpperCase()}!</span>
            <span>{revealedTheme.emoji}</span>
          </div>

          {/* Personalized outcome: Confetti winner vs Sweet comforting message */}
          {guessedRight && (
            <div
              className={`mt-4 sm:mt-5 rounded-3xl border-2 p-4 sm:p-6 ${revealedTheme.softPanelClass}`}
            >
              <div className="max-w-full inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1 text-xs sm:text-sm font-extrabold text-cocoa-900 shadow-sm mb-2 break-words">
                <PartyPopper className="w-4 h-4 text-sun-600 shrink-0" />
                <span>¡LE ATINASTE, {participantName.toUpperCase()}!</span>
              </div>
              <p className="text-sm sm:text-lg font-bold text-cocoa-900">
                ¡Tu intuición brilló como el sol! Acertaste que viene{" "}
                {revealedTheme.articleLabel}.
              </p>
              <button
                type="button"
                onClick={fireCelebrationConfetti}
                className={`mt-4 w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-2.5 font-display text-sm font-semibold transition ${revealedTheme.accentButtonClass}`}
              >
                <Sparkles className="w-4 h-4" />
                ¡Lanzar más confeti!
              </button>
            </div>
          )}

          {missedGuess && (
            <div className="mt-4 sm:mt-5 rounded-3xl border-2 border-sun-300 bg-gradient-to-br from-sun-50 via-sun-100/90 to-white p-4 sm:p-6">
              <div className="max-w-full inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1 text-xs sm:text-sm font-extrabold text-sun-600 shadow-sm mb-2 break-words">
                <Heart className="w-4 h-4 fill-sun-400 text-sun-600 shrink-0" />
                <span>¡Casi, {participantName}! 💛</span>
              </div>
              <p className="text-sm sm:text-lg font-bold text-cocoa-900 leading-relaxed">
                Aunque apostaste por{" "}
                <span className="underline decoration-sun-400 decoration-2">
                  {userVote === "girl" ? "Niña 🎀" : "Niño 🧸"}
                </span>
                , nuestro Rayito de Sol eligió sorprendernos siendo{" "}
                <span className={revealedTheme.textAccentClass}>
                  {revealedTheme.articleLabel}
                </span>
                . ¡Lo más hermoso es celebrar juntos su llegada llena de amor!
              </p>
            </div>
          )}

          {userVote === null && (
            <div className="mt-4 sm:mt-5 rounded-3xl border-2 border-sun-300 bg-sun-100/80 p-4 sm:p-5">
              <p className="text-sm sm:text-lg font-bold text-cocoa-900">
                ¡Qué alegría compartir contigo este momento mágico, {participantName}!
                Bienvenido seas, pequeño Rayito de Sol ☀️
              </p>
            </div>
          )}

          <div className="mt-4 sm:mt-5 flex justify-center">
            <button
              type="button"
              onClick={() => setCommentsOpen(true)}
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-sun-300 bg-sun-100/95 hover:bg-sun-200/90 px-5 py-3 font-display text-sm sm:text-base font-semibold text-cocoa-900 shadow-sm transition"
            >
              <MessageCircleHeart className="w-5 h-5 text-sun-600 shrink-0" />
              <span>Ver comentarios y buenos deseos ({visibleWishesCount})</span>
            </button>
          </div>
        </section>

        {/* Secondary Reveal Video */}
        <section className="sun-glass-card rounded-[1.75rem] sm:rounded-[2rem] p-5 sm:p-8 text-center animate-fade-slide-up">
          <div className="inline-flex items-center gap-2 rounded-full bg-sun-100 border border-sun-300 px-3.5 py-1 text-xs font-bold text-cocoa-800 mb-3">
            <Film className="w-3.5 h-3.5 text-sun-600" />
            Video especial de la revelación
          </div>
          <h2 className="font-display text-lg sm:text-2xl font-bold text-cocoa-900 mb-4">
            Un recuerdo para guardar por siempre
          </h2>

          {revealVideoUrl ? (
            <div>
              <div className="overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-sun-300 bg-cocoa-900/95 shadow-lg">
                <video
                  key={revealVideoUrl}
                  src={revealVideoUrl}
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                  className="w-full max-h-[55dvh] mx-auto rounded-2xl object-contain"
                />
              </div>
              <p className="mt-2 text-[11px] font-semibold text-cocoa-700/80">
                Si no inicia automáticamente en tu celular, toca ▶ para verlo.
              </p>
            </div>
          ) : (
            <div className="rounded-3xl border-2 border-dashed border-sun-300 bg-sun-100/70 px-5 py-8 sm:px-6 sm:py-10 text-sm font-semibold text-cocoa-700">
              ☀️ El video secundario aún no ha sido cargado por el anfitrión, ¡pero
              la celebración continúa en familia!
            </div>
          )}
        </section>

        {/* Final Prediction Summary */}
        <section className="sun-glass-card rounded-[1.75rem] sm:rounded-[2rem] p-5 sm:p-7 animate-fade-slide-up">
          <h3 className="font-display text-lg sm:text-xl font-bold text-cocoa-900 text-center mb-4">
            Así estuvo la votación de los invitados
          </h3>
          <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center">
            <div className="rounded-2xl bg-girl-50 border border-girl-200 p-3 sm:p-4">
              <p className="text-[11px] sm:text-xs font-bold text-girl-700">🎀 Niña</p>
              <p className="font-display text-xl sm:text-3xl font-bold text-girl-700">
                {girlCount}
              </p>
            </div>
            <div className="rounded-2xl bg-boy-50 border border-boy-200 p-3 sm:p-4">
              <p className="text-[11px] sm:text-xs font-bold text-boy-700">🧸 Niño</p>
              <p className="font-display text-xl sm:text-3xl font-bold text-boy-700">
                {boyCount}
              </p>
            </div>
            <div className="rounded-2xl bg-sun-100 border border-sun-300 p-3 sm:p-4">
              <p className="text-[11px] sm:text-xs font-bold text-cocoa-800">✨ Aciertos</p>
              <p className="font-display text-xl sm:text-3xl font-bold text-cocoa-900">
                {winnersPct}%
              </p>
            </div>
          </div>
        </section>

        {/* Post-reveal Wishes Box */}
        <section className="sun-glass-card rounded-[1.75rem] sm:rounded-[2rem] p-5 sm:p-7 animate-fade-slide-up">
          <h3 className="font-display text-lg sm:text-xl font-bold text-cocoa-900 mb-1">
            Envía tus felicitaciones a los papás 💌
          </h3>
          <p className="text-xs sm:text-sm text-cocoa-700 mb-3">
            ¡Ya que conoces la noticia, déjales un saludo lleno de amor!
          </p>
          <form onSubmit={handleWishSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              maxLength={500}
              value={wishText}
              onChange={(e) => setWishText(e.target.value)}
              placeholder={`Escribe tu felicitación como ${participantName}...`}
              className="flex-1 rounded-2xl border-2 border-sun-200 bg-white px-4 py-3 text-base font-semibold text-cocoa-900 focus:border-sun-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sendingWish || !wishText.trim()}
              className={`min-h-[48px] rounded-2xl px-5 py-3 font-display text-base sm:text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60 ${revealedTheme.accentButtonClass}`}
            >
              {sendingWish ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Enviar
            </button>
          </form>
          {wishSent && (
            <p className="mt-2 text-xs font-bold text-emerald-700">
              ✨ ¡Felicitación enviada a los papás!
            </p>
          )}

          <div className="mt-4 pt-4 border-t border-sun-200/80 flex justify-center">
            <button
              type="button"
              onClick={() => setCommentsOpen(true)}
              className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-2xl bg-sun-100 hover:bg-sun-200 border border-sun-300 px-5 py-2.5 font-display text-sm font-semibold text-cocoa-900 transition"
            >
              <MessageCircleHeart className="w-4 h-4 text-sun-600 shrink-0" />
              <span>Volver a ver los comentarios ({visibleWishesCount})</span>
            </button>
          </div>
        </section>
      </div>

      <WishesBookModal
        open={commentsOpen}
        onClose={() => setCommentsOpen(false)}
        wishes={wishes}
        title="Comentarios y Buenos Deseos"
        emptySubtitle="Sé el primero en dejar una felicitación para los papás."
      />
    </div>
  );
}
