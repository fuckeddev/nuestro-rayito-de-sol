"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Film,
  Heart,
  KeyRound,
  Loader2,
  LogOut,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { getGenderTheme } from "@/lib/theme";
import { enforceMutedVideo } from "@/lib/video";
import type {
  EventConfig,
  EventSecrets,
  GenderChoice,
  Participant,
  UserRole,
  Wish,
} from "@/lib/types";
import RayitoSun from "./RayitoSun";

interface AdminDashboardProps {
  eventConfig: EventConfig;
  participants: Participant[];
  wishes: Wish[];
  onRefreshAll: () => Promise<void>;
  onPreviewGuest: () => void;
  onSignOut: () => Promise<void>;
}

type AdminTab = "control" | "videos" | "wishes" | "participants";
type VideoSlot = "intro" | "boy" | "girl";

export default function AdminDashboard({
  eventConfig,
  participants,
  wishes,
  onRefreshAll,
  onPreviewGuest,
  onSignOut,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("control");
  const [secrets, setSecrets] = useState<EventSecrets | null>(null);
  const [revealSecretUI, setRevealSecretUI] = useState(false);

  const [durationSeconds, setDurationSeconds] = useState<number>(
    eventConfig.countdown_duration_seconds || 10
  );
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [uploadingSlot, setUploadingSlot] = useState<VideoSlot | null>(null);
  const [urlInputs, setUrlInputs] = useState({
    intro: eventConfig.intro_video_url ?? "",
    boy: "",
    girl: "",
  });

  const [editingParticipant, setEditingParticipant] =
    useState<Participant | null>(null);
  const [assignRole, setAssignRole] = useState<UserRole>("papas");
  const [assignUsername, setAssignUsername] = useState("");
  const [assignPassword, setAssignPassword] = useState("");
  const [showAssignPassword, setShowAssignPassword] = useState(false);

  const boyCount = participants.filter((p) => p.vote === "boy").length;
  const girlCount = participants.filter((p) => p.vote === "girl").length;

  async function loadSecrets() {
    const { data, error } = await supabase
      .from("event_secrets")
      .select("*")
      .eq("id", 1)
      .single();
    if (!error && data) {
      const typed = data as EventSecrets;
      setSecrets(typed);
      setUrlInputs((prev) => ({
        ...prev,
        intro: eventConfig.intro_video_url ?? "",
        boy: typed.boy_reveal_video_url ?? "",
        girl: typed.girl_reveal_video_url ?? "",
      }));
    }
  }

  useEffect(() => {
    void loadSecrets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setUrlInputs((prev) => ({
      ...prev,
      intro: eventConfig.intro_video_url ?? "",
    }));
  }, [eventConfig.intro_video_url]);

  function notify(msg: string) {
    setErrorMsg(null);
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 4000);
  }

  function fail(err: unknown) {
    setStatusMsg(null);
    setErrorMsg(
      err instanceof Error ? err.message : "Ocurrió un error inesperado."
    );
  }

  async function handleSelectSecretGender(gender: GenderChoice) {
    setActionLoading(`secret-${gender}`);
    try {
      const { data, error } = await supabase
        .from("event_secrets")
        .update({
          secret_gender: gender,
          updated_at: new Date().toISOString(),
        })
        .eq("id", 1)
        .select("*")
        .single();
      if (error) throw error;
      setSecrets(data as EventSecrets);
      notify(
        `Género secreto guardado (${gender === "girl" ? "Niña" : "Niño"}).`
      );
    } catch (err) {
      fail(err);
    } finally {
      setActionLoading(null);
    }
  }

  async function handleStartCountdown() {
    setActionLoading("start-countdown");
    try {
      const clamped = Math.min(300, Math.max(3, Number(durationSeconds) || 10));
      const { error } = await supabase.rpc("admin_start_countdown", {
        p_duration_seconds: clamped,
      });
      if (error) throw error;
      await onRefreshAll();
      notify(`¡Cuenta regresiva de ${clamped} segundos iniciada en vivo!`);
    } catch (err) {
      fail(err);
    } finally {
      setActionLoading(null);
    }
  }

  async function handleRevealNow() {
    setActionLoading("reveal-now");
    try {
      const { error } = await supabase.rpc("admin_reveal_now");
      if (error) throw error;
      await onRefreshAll();
      notify("¡Revelación activada para todos los invitados!");
    } catch (err) {
      fail(err);
    } finally {
      setActionLoading(null);
    }
  }

  async function handleResetEvent() {
    setActionLoading("reset");
    try {
      const { error } = await supabase.rpc("admin_reset_event");
      if (error) throw error;
      await onRefreshAll();
      notify("Evento reiniciado a Sala de Espera (los videos y votos se conservan).");
    } catch (err) {
      fail(err);
    } finally {
      setActionLoading(null);
    }
  }

  async function saveVideoUrl(slot: VideoSlot, url: string | null) {
    setActionLoading(`save-${slot}`);
    try {
      const cleanUrl = url && url.trim() ? url.trim() : null;
      if (slot === "intro") {
        const { error } = await supabase
          .from("event_config")
          .update({
            intro_video_url: cleanUrl,
            updated_at: new Date().toISOString(),
          })
          .eq("id", 1);
        if (error) throw error;
        await onRefreshAll();
      } else {
        const col =
          slot === "boy" ? "boy_reveal_video_url" : "girl_reveal_video_url";
        const { data, error } = await supabase
          .from("event_secrets")
          .update({
            [col]: cleanUrl,
            updated_at: new Date().toISOString(),
          })
          .eq("id", 1)
          .select("*")
          .single();
        if (error) throw error;
        setSecrets(data as EventSecrets);
      }
      setUrlInputs((prev) => ({ ...prev, [slot]: cleanUrl ?? "" }));
      notify("Video actualizado correctamente.");
    } catch (err) {
      fail(err);
    } finally {
      setActionLoading(null);
    }
  }

  async function handleFileUpload(slot: VideoSlot, file: File | undefined) {
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      fail(
        new Error(
          "El video supera los 50 MB permitidos. Comprímelo un poco o pega un enlace directo."
        )
      );
      return;
    }

    setUploadingSlot(slot);
    setErrorMsg(null);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() || "mp4";
      const filePath = `${slot}-video-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("event-videos")
        .upload(filePath, file, {
          upsert: true,
          contentType: file.type || "video/mp4",
          cacheControl: "3600",
        });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from("event-videos")
        .getPublicUrl(filePath);

      await saveVideoUrl(slot, publicData.publicUrl);
      notify("Video subido a Supabase Storage CDN y listo para la fiesta.");
    } catch (err) {
      fail(err);
    } finally {
      setUploadingSlot(null);
    }
  }

  async function handleToggleWishHidden(wish: Wish) {
    try {
      const { error } = await supabase
        .from("wishes")
        .update({ is_hidden: !wish.is_hidden })
        .eq("id", wish.id);
      if (error) throw error;
      await onRefreshAll();
    } catch (err) {
      fail(err);
    }
  }

  async function handleDeleteWish(wishId: string) {
    try {
      const { error } = await supabase.from("wishes").delete().eq("id", wishId);
      if (error) throw error;
      await onRefreshAll();
      notify("Mensaje eliminado.");
    } catch (err) {
      fail(err);
    }
  }

  function openAssignModal(p: Participant) {
    setEditingParticipant(p);
    setAssignRole(p.role === "invitado" ? "papas" : p.role);
    setAssignUsername(p.login_username ?? p.name);
    setAssignPassword("");
    setShowAssignPassword(false);
    setErrorMsg(null);
  }

  async function handleSaveParticipantCredentials(e: FormEvent) {
    e.preventDefault();
    if (!editingParticipant) return;

    setActionLoading("assign-credentials");
    setErrorMsg(null);
    try {
      const { data, error } = await supabase.rpc(
        "admin_assign_participant_credentials",
        {
          p_participant_id: editingParticipant.id,
          p_role: assignRole,
          p_password: assignPassword.trim() ? assignPassword : null,
          p_username: assignUsername.trim() ? assignUsername.trim() : null,
        }
      );
      if (error) throw error;

      const updated = data as Participant;
      await onRefreshAll();
      setEditingParticipant(null);

      if (updated.role === "invitado") {
        notify(`${updated.name} volvió al rol de Invitado.`);
      } else {
        notify(
          `¡Listo! ${updated.name} ahora es ${
            updated.role === "papas" ? "Papás" : "Admin"
          } (usuario de acceso: "${updated.login_username ?? updated.name}").`
        );
      }
    } catch (err) {
      fail(err);
    } finally {
      setActionLoading(null);
    }
  }

  async function handleDeleteParticipant(p: Participant) {
    try {
      if (p.auth_user_id) {
        const { error: demoteErr } = await supabase.rpc(
          "admin_assign_participant_credentials",
          {
            p_participant_id: p.id,
            p_role: "invitado",
            p_password: null,
            p_username: null,
          }
        );
        if (demoteErr) throw demoteErr;
      }
      const { error } = await supabase
        .from("participants")
        .delete()
        .eq("id", p.id);
      if (error) throw error;
      await onRefreshAll();
      notify("Participante eliminado.");
    } catch (err) {
      fail(err);
    }
  }

  const phaseLabel =
    eventConfig.phase === "waiting"
      ? "Sala de espera"
      : eventConfig.phase === "countdown"
        ? "Cuenta regresiva activa"
        : "¡Revelado!";

  return (
    <div className="relative z-10 min-h-[100dvh] px-3.5 py-5 pb-16 sm:px-4 sm:py-8">
      <div className="mx-auto max-w-5xl space-y-5 sm:space-y-6">
        {/* Top Admin Header */}
        <header className="sun-glass-card rounded-[1.75rem] sm:rounded-[2rem] p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
          <div className="flex items-center gap-3">
            <RayitoSun size="sm" mood="happy" />
            <div>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-sun-200 px-2.5 py-0.5 text-[11px] font-extrabold text-cocoa-900">
                  <Shield className="w-3 h-3" /> Panel Admin
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white border border-sun-300 px-2.5 py-0.5 text-[11px] font-bold text-cocoa-800">
                  Estado: {phaseLabel}
                </span>
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-cocoa-900 mt-0.5">
                Nuestro Rayito de Sol
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onPreviewGuest}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-xl bg-sun-100 hover:bg-sun-200 border border-sun-300 px-3 py-2 text-xs font-bold text-cocoa-900 transition"
            >
              <Eye className="w-4 h-4 shrink-0" />
              Vista invitado
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center justify-center gap-1.5 min-h-[42px] rounded-xl bg-white hover:bg-red-50 border border-sun-200 hover:border-red-200 px-3 py-2 text-xs font-bold text-cocoa-800 hover:text-red-700 transition"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              Salir
            </button>
          </div>
        </header>

        {/* Feedback Banners */}
        {statusMsg && (
          <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 px-4 py-3 text-sm font-bold text-emerald-800 flex items-center gap-2 animate-fade-slide-up">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="rounded-2xl bg-red-50 border-2 border-red-200 px-4 py-3 text-sm font-bold text-red-800 animate-fade-slide-up">
            {errorMsg}
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="sun-glass-card rounded-2xl p-4 text-center">
            <p className="text-xs font-bold text-cocoa-700">Invitados</p>
            <p className="font-display text-2xl font-bold text-cocoa-900">
              {participants.length}
            </p>
          </div>
          <div className="rounded-2xl bg-girl-50/95 border-2 border-girl-200 p-4 text-center">
            <p className="text-xs font-bold text-girl-700">🎀 Team Niña</p>
            <p className="font-display text-2xl font-bold text-girl-700">
              {girlCount}
            </p>
          </div>
          <div className="rounded-2xl bg-boy-50/95 border-2 border-boy-200 p-4 text-center">
            <p className="text-xs font-bold text-boy-700">🧸 Team Niño</p>
            <p className="font-display text-2xl font-bold text-boy-700">
              {boyCount}
            </p>
          </div>
          <div className="sun-glass-card rounded-2xl p-4 text-center">
            <p className="text-xs font-bold text-cocoa-700">Buenos Deseos</p>
            <p className="font-display text-2xl font-bold text-cocoa-900">
              {wishes.length}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
          {(
            [
              { id: "control", label: "Revelación", icon: Sparkles },
              { id: "videos", label: "Videos", icon: Film },
              {
                id: "wishes",
                label: `Mensajes (${wishes.length})`,
                icon: Heart,
              },
              {
                id: "participants",
                label: `Roles (${participants.length})`,
                icon: Users,
              },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-2xl px-3 sm:px-4 py-2.5 font-display text-xs sm:text-sm font-semibold transition ${
                activeTab === id
                  ? "sun-button-primary"
                  : "bg-white/85 border border-sun-200 text-cocoa-800 hover:bg-sun-100"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </nav>

        {/* TAB 1: CONTROL DE REVELACIÓN */}
        {activeTab === "control" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Secret Gender Card */}
            <section className="sun-glass-card rounded-[2rem] p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-cocoa-900">
                    1. Elige el género secreto
                  </h2>
                  <p className="text-xs text-cocoa-700">
                    Solo tú como Admin puedes verlo y cambiarlo. Se mantiene
                    oculto para invitados y papás hasta el final de la cuenta
                    regresiva.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRevealSecretUI((v) => !v)}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-sun-100 hover:bg-sun-200 border border-sun-300 px-3 py-1.5 text-xs font-bold text-cocoa-900"
                >
                  {revealSecretUI ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" /> Ocultar
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" /> Mostrar
                    </>
                  )}
                </button>
              </div>

              <div
                className={`rounded-2xl border-2 border-dashed border-sun-300 bg-sun-50/90 p-4 transition ${
                  revealSecretUI ? "" : "blur-md select-none pointer-events-none"
                }`}
              >
                <p className="text-xs font-bold text-cocoa-700 mb-3">
                  Selección actual:{" "}
                  <span className="text-cocoa-900">
                    {secrets?.secret_gender === "girl"
                      ? "🎀 Niña"
                      : secrets?.secret_gender === "boy"
                        ? "🧸 Niño"
                        : "Sin seleccionar aún"}
                  </span>
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={actionLoading !== null}
                    onClick={() => handleSelectSecretGender("girl")}
                    className={`rounded-2xl border-2 py-4 px-3 font-display text-base font-bold transition ${
                      secrets?.secret_gender === "girl"
                        ? "border-girl-400 bg-girl-100 text-girl-700 ring-2 ring-girl-300"
                        : "border-girl-200 bg-girl-50 text-girl-700 hover:bg-girl-100"
                    }`}
                  >
                    🎀 Es Niña
                  </button>
                  <button
                    type="button"
                    disabled={actionLoading !== null}
                    onClick={() => handleSelectSecretGender("boy")}
                    className={`rounded-2xl border-2 py-4 px-3 font-display text-base font-bold transition ${
                      secrets?.secret_gender === "boy"
                        ? "border-boy-400 bg-boy-100 text-boy-700 ring-2 ring-boy-300"
                        : "border-boy-200 bg-boy-50 text-boy-700 hover:bg-boy-100"
                    }`}
                  >
                    🧸 Es Niño
                  </button>
                </div>
              </div>

              {!revealSecretUI && (
                <p className="text-[11px] font-semibold text-cocoa-700 text-center">
                  🔒 Modo anti-spoilers activo: pulsa “Mostrar” cuando nadie mire
                  tu pantalla.
                </p>
              )}
            </section>

            {/* Countdown Control Card */}
            <section className="sun-glass-card rounded-[2rem] p-6 space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-cocoa-900">
                  2. Control de cuenta regresiva
                </h2>
                <p className="text-xs text-cocoa-700">
                  Define cuántos segundos dura el conteo y cuándo arranca en los
                  teléfonos de todos.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-cocoa-800 mb-2">
                  Duración de la cuenta regresiva (segundos)
                </label>
                <div className="flex flex-wrap gap-2 mb-2.5">
                  {[10, 15, 30, 60].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setDurationSeconds(sec)}
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-bold border transition ${
                        durationSeconds === sec
                          ? "bg-sun-300 border-sun-500 text-cocoa-900"
                          : "bg-white border-sun-200 text-cocoa-700 hover:bg-sun-50"
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-sun-600" />
                  <input
                    type="number"
                    min={3}
                    max={300}
                    value={durationSeconds}
                    onChange={(e) =>
                      setDurationSeconds(Number(e.target.value) || 10)
                    }
                    className="w-28 min-h-[44px] rounded-xl border-2 border-sun-200 bg-white px-3 py-2 text-base sm:text-sm font-bold text-cocoa-900 focus:border-sun-500 focus:outline-none"
                  />
                  <span className="text-xs font-semibold text-cocoa-700">
                    segundos (3 a 300)
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  disabled={actionLoading !== null}
                  onClick={handleStartCountdown}
                  className="sun-button-primary w-full rounded-2xl py-3.5 px-5 font-display text-base font-bold flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {actionLoading === "start-countdown" ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Play className="w-5 h-5" />
                  )}
                  Iniciar cuenta regresiva en vivo
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={actionLoading !== null}
                    onClick={handleRevealNow}
                    className="rounded-2xl border-2 border-sun-300 bg-sun-100 hover:bg-sun-200 py-2.5 px-4 font-display text-sm font-bold text-cocoa-900 flex items-center justify-center gap-1.5 disabled:opacity-60 transition"
                  >
                    <Sparkles className="w-4 h-4" />
                    Revelar ahora
                  </button>
                  <button
                    type="button"
                    disabled={actionLoading !== null}
                    onClick={handleResetEvent}
                    className="rounded-2xl border-2 border-sun-200 bg-white hover:bg-sun-50 py-2.5 px-4 font-display text-sm font-bold text-cocoa-800 flex items-center justify-center gap-1.5 disabled:opacity-60 transition"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Volver a Sala de Espera
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: VIDEOS DEL EVENTO */}
        {activeTab === "videos" && (
          <div className="space-y-5">
            <div className="sun-glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs sm:text-sm font-semibold text-cocoa-800">
                ⚡ Los videos se suben directo a{" "}
                <span className="font-bold">Supabase Storage CDN</span> (máx. 50
                MB cada uno, formato MP4/WebM) para que carguen rápido en los
                celulares de todos los invitados.
              </p>
              <button
                type="button"
                onClick={() => setRevealSecretUI((v) => !v)}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-sun-100 hover:bg-sun-200 border border-sun-300 px-3 py-1.5 text-xs font-bold text-cocoa-900"
              >
                {revealSecretUI ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" /> Ocultar previews secretos
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" /> Mostrar previews secretos
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {(
                [
                  {
                    slot: "intro" as VideoSlot,
                    title: "Video 1 · Video Inicial (Sin sonido)",
                    subtitle:
                      "Se muestra sin sonido justo después de que cada invitado vota.",
                    currentUrl: eventConfig.intro_video_url,
                    isSecret: false,
                  },
                  {
                    slot: "boy" as VideoSlot,
                    title: "Video 2A · Si es Niño 🧸",
                    subtitle:
                      "Video secundario que aparece al final si elegiste Niño.",
                    currentUrl: secrets?.boy_reveal_video_url ?? null,
                    isSecret: true,
                  },
                  {
                    slot: "girl" as VideoSlot,
                    title: "Video 2B · Si es Niña 🎀",
                    subtitle:
                      "Video secundario que aparece al final si elegiste Niña.",
                    currentUrl: secrets?.girl_reveal_video_url ?? null,
                    isSecret: true,
                  },
                ] as const
              ).map(({ slot, title, subtitle, currentUrl, isSecret }) => (
                <section
                  key={slot}
                  className="sun-glass-card rounded-[2rem] p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <h3 className="font-display text-lg font-bold text-cocoa-900">
                      {title}
                    </h3>
                    <p className="text-xs text-cocoa-700 mb-3">{subtitle}</p>

                    <div
                      className={`rounded-2xl overflow-hidden border border-sun-200 bg-sun-50 mb-3 ${
                        isSecret && !revealSecretUI ? "blur-md select-none" : ""
                      }`}
                    >
                      {currentUrl ? (
                        <video
                          key={currentUrl}
                          src={currentUrl}
                          controls
                          muted={slot === "intro"}
                          playsInline
                          preload="metadata"
                          onLoadedMetadata={
                            slot === "intro"
                              ? (e) => enforceMutedVideo(e.currentTarget)
                              : undefined
                          }
                          onPlay={
                            slot === "intro"
                              ? (e) => enforceMutedVideo(e.currentTarget)
                              : undefined
                          }
                          onVolumeChange={
                            slot === "intro"
                              ? (e) => enforceMutedVideo(e.currentTarget)
                              : undefined
                          }
                          className="w-full h-44 bg-black object-contain"
                        />
                      ) : (
                        <div className="h-44 flex flex-col items-center justify-center text-xs font-semibold text-cocoa-700 px-4 text-center">
                          <Film className="w-6 h-6 text-sun-500 mb-1" />
                          Sin video cargado aún
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <label className="w-full min-h-[46px] cursor-pointer rounded-xl bg-sun-100 hover:bg-sun-200 border border-sun-300 px-3.5 py-2.5 text-xs font-bold text-cocoa-900 flex items-center justify-center gap-2 transition">
                      {uploadingSlot === slot ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Subiendo video...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4" />
                          Subir archivo MP4 / WebM
                        </>
                      )}
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        className="hidden"
                        disabled={uploadingSlot !== null}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          void handleFileUpload(slot, f);
                          e.target.value = "";
                        }}
                      />
                    </label>

                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-1.5">
                      <input
                        type="url"
                        value={urlInputs[slot]}
                        onChange={(e) =>
                          setUrlInputs((prev) => ({
                            ...prev,
                            [slot]: e.target.value,
                          }))
                        }
                        placeholder="O pega URL directa del video"
                        className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-sun-200 bg-white px-3 py-2 text-base sm:text-xs text-cocoa-900 focus:border-sun-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={actionLoading !== null}
                        onClick={() => saveVideoUrl(slot, urlInputs[slot])}
                        className="min-h-[44px] rounded-xl bg-sun-300 hover:bg-sun-400 px-4 py-2 text-xs font-bold text-cocoa-900 transition"
                      >
                        Guardar
                      </button>
                    </div>

                    {currentUrl && (
                      <button
                        type="button"
                        disabled={actionLoading !== null}
                        onClick={() => saveVideoUrl(slot, null)}
                        className="w-full min-h-[42px] rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 py-1.5 text-xs font-bold text-red-700 transition"
                      >
                        Quitar video
                      </button>
                    )}
                  </div>
                </section>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: GESTIÓN DE MENSAJES */}
        {activeTab === "wishes" && (
          <section className="sun-glass-card rounded-[2rem] p-5 sm:p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-cocoa-900">
              Mensajes de buenos deseos ({wishes.length})
            </h2>
            {wishes.length === 0 ? (
              <p className="text-sm text-cocoa-700 py-8 text-center">
                Todavía no hay mensajes registrados.
              </p>
            ) : (
              <div className="space-y-2.5">
                {wishes.map((w) => {
                  const t = getGenderTheme(w.author_vote);
                  return (
                    <div
                      key={w.id}
                      className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        w.is_hidden
                          ? "bg-stone-100/80 border-stone-300 opacity-70"
                          : "bg-white/95 border-sun-200"
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-bold text-cocoa-900 break-words">
                            {w.author_name}
                          </span>
                          {w.author_vote && (
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${t.badgeClass}`}
                            >
                              {t.emoji} {t.teamLabel}
                            </span>
                          )}
                          {w.is_hidden && (
                            <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[11px] font-bold text-stone-700">
                              Oculto para papás
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-cocoa-800 break-words">{w.message}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleWishHidden(w)}
                          className="min-h-[42px] rounded-xl border border-sun-200 bg-sun-50 hover:bg-sun-100 px-3 py-1.5 text-xs font-bold text-cocoa-900 flex items-center gap-1"
                        >
                          {w.is_hidden ? (
                            <>
                              <Eye className="w-3.5 h-3.5" /> Mostrar
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" /> Ocultar
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteWish(w.id)}
                          className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 p-2 text-red-700"
                          aria-label="Eliminar mensaje"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 4: INVITADOS Y ROLES */}
        {activeTab === "participants" && (
          <section className="sun-glass-card rounded-[2rem] p-5 sm:p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-cocoa-900">
              Invitados registrados y asignación de roles ({participants.length})
            </h2>
            <p className="text-xs text-cocoa-700">
              Reconoce a los papás en la lista y dales rol de{" "}
              <span className="font-bold">Papás</span> con su usuario y
              contraseña para que entren con su propio nombre y vean los
              mensajes en vivo.
            </p>

            {participants.length === 0 ? (
              <p className="text-sm text-cocoa-700 py-8 text-center">
                Aún no hay invitados registrados.
              </p>
            ) : (
              <div className="space-y-2.5">
                {participants.map((p) => {
                  const t = getGenderTheme(p.vote);
                  const roleBadge =
                    p.role === "papas"
                      ? {
                          label: "💛 Papás",
                          cls: "bg-sun-200 text-cocoa-900 border border-sun-400",
                        }
                      : p.role === "admin"
                        ? {
                            label: "🛡️ Admin",
                            cls: "bg-cocoa-900 text-sun-50 border border-cocoa-800",
                          }
                        : {
                            label: "Invitado",
                            cls: "bg-stone-100 text-stone-700 border border-stone-200",
                          };

                  return (
                    <div
                      key={p.id}
                      className="rounded-2xl bg-white/95 border border-sun-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-bold text-cocoa-900 break-words">
                            {p.name}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${t.badgeClass}`}
                          >
                            {p.vote ? `${t.emoji} ${t.label}` : "Sin voto"}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${roleBadge.cls}`}
                          >
                            {roleBadge.label}
                          </span>
                        </div>
                        {p.login_username && (
                          <p className="text-[11px] font-bold text-emerald-700 flex items-center gap-1 break-words">
                            <KeyRound className="w-3 h-3 shrink-0" />
                            Usuario de acceso: {p.login_username}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openAssignModal(p)}
                          className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-sun-100 hover:bg-sun-200 border border-sun-300 px-3.5 py-2 text-xs font-bold text-cocoa-900 transition"
                        >
                          <KeyRound className="w-3.5 h-3.5 shrink-0" />
                          Asignar rol y clave
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteParticipant(p)}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 p-2 text-red-700"
                          aria-label={`Eliminar a ${p.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </div>

      {/* Assign Role & Password Modal */}
      {editingParticipant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-cocoa-900/45 backdrop-blur-sm px-4 py-6">
          <div className="w-full max-w-md sun-glass-card rounded-3xl p-5 sm:p-7 relative animate-fade-slide-up">
            <button
              type="button"
              onClick={() => setEditingParticipant(null)}
              className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-cocoa-700 hover:bg-sun-100 transition"
              aria-label="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="pr-8 mb-4">
              <span className="inline-flex items-center gap-1 rounded-full bg-sun-200 px-2.5 py-0.5 text-[11px] font-extrabold text-cocoa-900 mb-1">
                <KeyRound className="w-3 h-3" /> Rol y contraseña
              </span>
              <h2 className="font-display text-xl font-bold text-cocoa-900 break-words">
                {editingParticipant.name}
              </h2>
              <p className="text-xs text-cocoa-700">
                Configura su rol y sus credenciales para entrar desde “Acceso
                Papás / Admin”.
              </p>
            </div>

            <form
              onSubmit={handleSaveParticipantCredentials}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-cocoa-800 mb-1.5">
                  Rol asignado
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { value: "invitado", label: "Invitado" },
                      { value: "papas", label: "💛 Papás" },
                      { value: "admin", label: "🛡️ Admin" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setAssignRole(opt.value)}
                      className={`min-h-[44px] rounded-xl border-2 px-2 py-2 text-xs font-bold transition ${
                        assignRole === opt.value
                          ? "border-sun-500 bg-sun-200 text-cocoa-900"
                          : "border-sun-200 bg-white text-cocoa-700 hover:bg-sun-50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {assignRole !== "invitado" && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-cocoa-800 mb-1">
                      Usuario para iniciar sesión
                    </label>
                    <input
                      type="text"
                      value={assignUsername}
                      onChange={(e) => setAssignUsername(e.target.value)}
                      placeholder={editingParticipant.name}
                      className="w-full min-h-[44px] rounded-xl border-2 border-sun-200 bg-white px-3.5 py-2.5 text-base font-semibold text-cocoa-900 focus:border-sun-500 focus:outline-none"
                    />
                    <p className="mt-1 text-[11px] text-cocoa-700">
                      Pueden ingresar escribiendo exactamente este nombre (sin
                      importar mayúsculas o tildes).
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-cocoa-800 mb-1">
                      Contraseña
                    </label>
                    <div className="relative">
                      <input
                        type={showAssignPassword ? "text" : "password"}
                        value={assignPassword}
                        onChange={(e) => setAssignPassword(e.target.value)}
                        placeholder={
                          editingParticipant.auth_user_id
                            ? "Dejar vacío para mantener la actual"
                            : "Mínimo 4 caracteres"
                        }
                        className="w-full min-h-[44px] rounded-xl border-2 border-sun-200 bg-white pl-3.5 pr-12 py-2.5 text-base font-semibold text-cocoa-900 focus:border-sun-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAssignPassword((v) => !v)}
                        className="absolute right-1 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-lg text-cocoa-700 hover:bg-sun-100"
                        aria-label="Mostrar u ocultar contraseña"
                      >
                        {showAssignPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </>
              )}

              {errorMsg && (
                <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-semibold text-red-700">
                  {errorMsg}
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditingParticipant(null)}
                  className="min-h-[46px] flex-1 rounded-xl border border-sun-300 bg-white px-4 py-2.5 text-sm font-bold text-cocoa-800 hover:bg-sun-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={actionLoading === "assign-credentials"}
                  className="sun-button-primary min-h-[46px] flex-1 rounded-xl px-4 py-2.5 font-display text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {actionLoading === "assign-credentials" ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    "Guardar cambios"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
