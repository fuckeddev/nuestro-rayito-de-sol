"use client";

import { useEffect } from "react";
import { Heart, X } from "lucide-react";
import { getGenderTheme } from "@/lib/theme";
import type { Wish } from "@/lib/types";

interface WishesBookModalProps {
  open: boolean;
  onClose: () => void;
  wishes: Wish[];
  title?: string;
  emptySubtitle?: string;
}

export default function WishesBookModal({
  open,
  onClose,
  wishes,
  title = "Libro de Buenos Deseos",
  emptySubtitle = "En cuanto los invitados escriban sus buenos deseos, aparecerán aquí en tiempo real.",
}: WishesBookModalProps) {
  const visibleWishes = wishes.filter((w) => !w.is_hidden);

  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-cocoa-900/45 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-2xl max-h-[88dvh] flex flex-col sun-glass-card rounded-t-[1.75rem] sm:rounded-[2rem] overflow-hidden animate-fade-slide-up"
      >
        <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-sun-100 via-sun-50 to-sun-100 px-5 sm:px-6 py-4 border-b border-sun-200">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sun-200 text-cocoa-900">
              <Heart className="w-5 h-5 fill-sun-500 text-cocoa-900" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold text-cocoa-900 truncate">
                {title}
              </h2>
              <p className="text-xs font-semibold text-cocoa-700">
                {visibleWishes.length}{" "}
                {visibleWishes.length === 1
                  ? "comentario recibido"
                  : "comentarios recibidos"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-cocoa-800 hover:bg-sun-200/70 transition"
            aria-label="Cerrar comentarios"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 safe-bottom space-y-3">
          {visibleWishes.length === 0 ? (
            <div className="text-center py-12 text-cocoa-700">
              <p className="text-3xl mb-2">☀️</p>
              <p className="font-display text-lg font-semibold text-cocoa-900">
                Aún no hay comentarios
              </p>
              <p className="text-sm">{emptySubtitle}</p>
            </div>
          ) : (
            visibleWishes.map((wish) => {
              const authorTheme = getGenderTheme(wish.author_vote);
              const formattedTime = new Date(wish.created_at).toLocaleTimeString(
                "es-ES",
                { hour: "2-digit", minute: "2-digit" }
              );
              return (
                <article
                  key={wish.id}
                  className="rounded-2xl bg-white/95 border border-sun-200 p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="font-display text-base font-bold text-cocoa-900 break-words">
                        {wish.author_name}
                      </span>
                      {wish.author_vote && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${authorTheme.badgeClass}`}
                        >
                          {authorTheme.emoji} {authorTheme.teamLabel}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-semibold text-cocoa-700/70">
                      {formattedTime}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base text-cocoa-800 leading-relaxed break-words">
                    {wish.message}
                  </p>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
