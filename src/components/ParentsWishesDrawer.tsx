"use client";

import { useEffect, useRef, useState } from "react";
import { Heart, MessageCircleHeart, Sparkles, X } from "lucide-react";
import { getGenderTheme } from "@/lib/theme";
import type { Wish } from "@/lib/types";

interface ParentsWishesDrawerProps {
  wishes: Wish[];
}

export default function ParentsWishesDrawer({
  wishes,
}: ParentsWishesDrawerProps) {
  const [open, setOpen] = useState(false);
  const [seenCount, setSeenCount] = useState(wishes.length);
  const [latestToast, setLatestToast] = useState<Wish | null>(null);
  const prevLengthRef = useRef(wishes.length);

  const visibleWishes = wishes.filter((w) => !w.is_hidden);
  const unreadCount = open ? 0 : Math.max(0, visibleWishes.length - seenCount);

  useEffect(() => {
    if (visibleWishes.length > prevLengthRef.current) {
      const newest = visibleWishes[0];
      if (newest && !open) {
        setLatestToast(newest);
        const timer = setTimeout(() => setLatestToast(null), 5000);
        prevLengthRef.current = visibleWishes.length;
        return () => clearTimeout(timer);
      }
    }
    prevLengthRef.current = visibleWishes.length;
  }, [visibleWishes, open]);

  useEffect(() => {
    if (open) {
      setSeenCount(visibleWishes.length);
      setLatestToast(null);
    }
  }, [open, visibleWishes.length]);

  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  return (
    <>
      {/* Live incoming wish toast */}
      {latestToast && !open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-20 sm:bottom-24 left-3 right-3 sm:left-auto sm:right-6 z-40 sm:max-w-xs text-left sun-glass-card rounded-2xl p-3.5 shadow-xl animate-fade-slide-up border-sun-400"
        >
          <p className="text-xs font-extrabold text-sun-600 flex items-center gap-1 mb-0.5">
            <Sparkles className="w-3.5 h-3.5 shrink-0" /> Nuevo mensaje para ustedes
          </p>
          <p className="text-xs font-bold text-cocoa-900 truncate">
            {latestToast.author_name}:
          </p>
          <p className="text-xs text-cocoa-700 line-clamp-2 break-words">
            “{latestToast.message}”
          </p>
        </button>
      )}

      {/* Floating button for Parents */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
        className="fixed right-3 sm:right-6 z-40 max-w-[calc(100vw-1.5rem)] sun-button-primary rounded-full px-4 sm:px-5 py-3 sm:py-3.5 font-display text-sm sm:text-base font-bold flex items-center gap-2 sm:gap-2.5 shadow-2xl border-2 border-white/80"
      >
        <MessageCircleHeart className="w-5 h-5 shrink-0" />
        <span className="truncate">Mensajes en vivo ({visibleWishes.length})</span>
        {unreadCount > 0 && (
          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-girl-300 px-1.5 text-xs font-extrabold text-cocoa-900 animate-bounce shrink-0">
            +{unreadCount}
          </span>
        )}
      </button>

      {/* Full Wishes Book Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-cocoa-900/45 backdrop-blur-sm p-0 sm:p-4">
          <div className="w-full sm:max-w-2xl max-h-[88dvh] flex flex-col sun-glass-card rounded-t-[1.75rem] sm:rounded-[2rem] overflow-hidden animate-fade-slide-up">
            <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-sun-100 via-sun-50 to-sun-100 px-5 sm:px-6 py-4 border-b border-sun-200">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sun-200 text-cocoa-900">
                  <Heart className="w-5 h-5 fill-sun-500 text-cocoa-900" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-lg sm:text-xl font-bold text-cocoa-900 truncate">
                    Libro de Buenos Deseos
                  </h2>
                  <p className="text-xs font-semibold text-cocoa-700">
                    {visibleWishes.length}{" "}
                    {visibleWishes.length === 1
                      ? "mensaje recibido en vivo"
                      : "mensajes recibidos en vivo"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-cocoa-800 hover:bg-sun-200/70 transition"
                aria-label="Cerrar mensajes"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 safe-bottom space-y-3">
              {visibleWishes.length === 0 ? (
                <div className="text-center py-12 text-cocoa-700">
                  <p className="text-3xl mb-2">☀️</p>
                  <p className="font-display text-lg font-semibold text-cocoa-900">
                    Aún no llegan mensajes
                  </p>
                  <p className="text-sm">
                    En cuanto los invitados escriban sus buenos deseos, aparecerán aquí en tiempo real.
                  </p>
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
      )}
    </>
  );
}
