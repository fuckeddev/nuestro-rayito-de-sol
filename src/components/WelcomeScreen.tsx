"use client";

import { useState, type FormEvent } from "react";
import { KeyRound, Loader2, Sparkles, X } from "lucide-react";
import RayitoSun from "./RayitoSun";

interface WelcomeScreenProps {
  onRegisterGuest: (name: string) => Promise<void>;
  onLoginStaff: (username: string, password: string) => Promise<void>;
}

export default function WelcomeScreen({
  onRegisterGuest,
  onLoginStaff,
}: WelcomeScreenProps) {
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showStaffModal, setShowStaffModal] = useState(false);
  const [staffUser, setStaffUser] = useState("");
  const [staffPass, setStaffPass] = useState("");
  const [staffLoading, setStaffLoading] = useState(false);
  const [staffError, setStaffError] = useState<string | null>(null);

  async function handleGuestSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Por favor escribe tu nombre para entrar a la fiesta.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onRegisterGuest(trimmed);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No pudimos registrarte. Intenta de nuevo."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStaffSubmit(e: FormEvent) {
    e.preventDefault();
    if (!staffUser.trim() || !staffPass) {
      setStaffError("Ingresa tu usuario y contraseña.");
      return;
    }
    setStaffError(null);
    setStaffLoading(true);
    try {
      await onLoginStaff(staffUser, staffPass);
      setShowStaffModal(false);
    } catch (err) {
      setStaffError(
        err instanceof Error
          ? err.message
          : "Usuario o contraseña incorrectos."
      );
    } finally {
      setStaffLoading(false);
    }
  }

  return (
    <div className="relative z-10 min-h-[100dvh] flex flex-col items-center justify-center px-3.5 py-6 sm:px-4 sm:py-10">
      <div className="w-full max-w-md sun-glass-card rounded-[1.75rem] sm:rounded-[2rem] p-5 sm:p-9 text-center animate-fade-slide-up">
        <div className="flex justify-center mb-2.5 sm:mb-3">
          <RayitoSun size="lg" mood="happy" />
        </div>

        <p className="font-script text-lg sm:text-xl text-sun-600 mb-1">
          ¡Bienvenidos a celebrar!
        </p>
        <h1 className="font-display text-2xl sm:text-4xl font-bold text-cocoa-900 tracking-tight mb-2">
          Nuestro Rayito de Sol
        </h1>
        <p className="text-sm sm:text-base text-cocoa-700 leading-relaxed mb-6 sm:mb-7">
          Hoy descubrimos juntos si viene un pequeño solcito azul o una dulce
          estrellita rosada. Solo dinos tu nombre para comenzar.
        </p>

        <form onSubmit={handleGuestSubmit} className="space-y-4 text-left">
          <div>
            <label
              htmlFor="guest-name"
              className="block text-sm font-bold text-cocoa-800 mb-1.5 ml-1"
            >
              ¿Cómo te llamas?
            </label>
            <input
              id="guest-name"
              type="text"
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Tía Laura, Primo Juan..."
              className="w-full rounded-2xl border-2 border-sun-300 bg-white/95 px-4 py-3.5 text-base font-semibold text-cocoa-900 placeholder:text-cocoa-700/45 focus:border-sun-500 focus:outline-none focus:ring-4 focus:ring-sun-200/70 transition"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm font-semibold text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="sun-button-primary w-full min-h-[48px] rounded-2xl py-3.5 px-6 font-display text-lg font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Entrando...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                ¡Entrar a la fiesta!
              </>
            )}
          </button>
        </form>

        <div className="mt-7 pt-5 border-t border-sun-200/80 flex justify-center">
          <button
            type="button"
            onClick={() => {
              setStaffError(null);
              setShowStaffModal(true);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-cocoa-700/80 hover:text-cocoa-900 px-3 py-1.5 rounded-full hover:bg-sun-100/80 transition"
          >
            <KeyRound className="w-3.5 h-3.5" />
            Acceso Papás / Admin
          </button>
        </div>
      </div>

      {/* Staff Login Modal */}
      {showStaffModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-cocoa-900/40 backdrop-blur-sm px-4 py-6">
          <div className="w-full max-w-sm sun-glass-card rounded-3xl p-5 sm:p-7 relative animate-fade-slide-up">
            <button
              type="button"
              onClick={() => setShowStaffModal(false)}
              className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-cocoa-700 hover:bg-sun-100 transition"
              aria-label="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4 pr-8">
              <RayitoSun size="sm" />
              <div>
                <h2 className="font-display text-xl font-bold text-cocoa-900">
                  Acceso Especial
                </h2>
                <p className="text-xs text-cocoa-700">
                  Para Papás o Administrador del evento
                </p>
              </div>
            </div>

            <form onSubmit={handleStaffSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-cocoa-800 mb-1">
                  Usuario
                </label>
                <input
                  type="text"
                  value={staffUser}
                  onChange={(e) => setStaffUser(e.target.value)}
                  placeholder="Tu nombre o usuario"
                  autoComplete="username"
                  className="w-full rounded-xl border-2 border-sun-200 bg-white px-3.5 py-2.5 text-base font-semibold text-cocoa-900 focus:border-sun-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-cocoa-800 mb-1">
                  Contraseña
                </label>
                <input
                  type="password"
                  value={staffPass}
                  onChange={(e) => setStaffPass(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full rounded-xl border-2 border-sun-200 bg-white px-3.5 py-2.5 text-base font-semibold text-cocoa-900 focus:border-sun-500 focus:outline-none"
                />
              </div>

              {staffError && (
                <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-semibold text-red-700">
                  {staffError}
                </p>
              )}

              <button
                type="submit"
                disabled={staffLoading}
                className="sun-button-primary w-full min-h-[48px] rounded-xl py-3 font-display text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {staffLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Validando...
                  </>
                ) : (
                  "Ingresar"
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
