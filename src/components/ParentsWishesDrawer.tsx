"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircleHeart, Sparkles } from "lucide-react";
import type { Wish } from "@/lib/types";
import WishesBookModal from "./WishesBookModal";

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
      <WishesBookModal
        open={open}
        onClose={() => setOpen(false)}
        wishes={wishes}
      />
    </>
  );
}
