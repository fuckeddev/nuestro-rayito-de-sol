"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, LogOut, Shield } from "lucide-react";
import AdminDashboard from "@/components/AdminDashboard";
import CountdownOverlay from "@/components/CountdownOverlay";
import IntroVideoModal from "@/components/IntroVideoModal";
import ParentsWishesDrawer from "@/components/ParentsWishesDrawer";
import RayitoSun from "@/components/RayitoSun";
import RevealScreen from "@/components/RevealScreen";
import SunnyBackdrop from "@/components/SunnyBackdrop";
import VoteScreen from "@/components/VoteScreen";
import WaitingRoom from "@/components/WaitingRoom";
import WelcomeScreen from "@/components/WelcomeScreen";
import { extractAuthRole, resolveLoginEmail, supabase } from "@/lib/supabase";
import type {
  EventConfig,
  GenderChoice,
  GuestSession,
  Participant,
  UserRole,
  Wish,
} from "@/lib/types";

const STORAGE_KEY = "rayito_guest_session_v1";

export default function HomePage() {
  const [loading, setLoading] = useState(true);
  const [eventConfig, setEventConfig] = useState<EventConfig | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [wishes, setWishes] = useState<Wish[]>([]);

  const [guestSession, setGuestSession] = useState<GuestSession | null>(null);
  const [authRole, setAuthRole] = useState<UserRole | null>(null);
  const [adminPreviewGuest, setAdminPreviewGuest] = useState(false);

  const [showIntroVideo, setShowIntroVideo] = useState(false);
  const [isChangingVote, setIsChangingVote] = useState(false);

  const saveGuestSession = useCallback((session: GuestSession | null) => {
    setGuestSession(session);
    if (typeof window !== "undefined") {
      if (session) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  const fetchAllData = useCallback(async () => {
    const [configRes, participantsRes, wishesRes] = await Promise.all([
      supabase.from("event_config").select("*").eq("id", 1).single(),
      supabase
        .from("participants")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("wishes")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    if (configRes.data) {
      setEventConfig(configRes.data as EventConfig);
    }
    if (participantsRes.data) {
      const list = participantsRes.data as Participant[];
      setParticipants(list);

      // Sync guest session vote/role if updated in DB (e.g., Admin promoted to 'papas')
      setGuestSession((prev) => {
        if (!prev) return prev;
        const match = list.find((p) => p.id === prev.id);
        if (!match) return prev;
        if (match.vote !== prev.vote || match.role !== prev.role) {
          const updated: GuestSession = {
            ...prev,
            vote: match.vote,
            role: match.role,
          };
          if (typeof window !== "undefined") {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
          }
          return updated;
        }
        return prev;
      });
    }
    if (wishesRes.data) {
      setWishes(wishesRes.data as Wish[]);
    }
  }, []);

  // Initial load + auth check + local guest restore
  useEffect(() => {
    let active = true;

    async function init() {
      try {
        if (typeof window !== "undefined") {
          const raw = window.localStorage.getItem(STORAGE_KEY);
          if (raw) {
            try {
              const parsed = JSON.parse(raw) as GuestSession;
              if (parsed?.id && parsed?.token && parsed?.name) {
                setGuestSession(parsed);
              }
            } catch {
              window.localStorage.removeItem(STORAGE_KEY);
            }
          }
        }

        const { data: sessionData } = await supabase.auth.getSession();
        if (active && sessionData.session?.user) {
          setAuthRole(
            extractAuthRole(
              sessionData.session.user.app_metadata as Record<string, unknown>
            )
          );
        }

        await fetchAllData();
      } finally {
        if (active) setLoading(false);
      }
    }

    void init();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session?.user) {
          setAuthRole(
            extractAuthRole(
              session.user.app_metadata as Record<string, unknown>
            )
          );
        } else {
          setAuthRole(null);
          setAdminPreviewGuest(false);
        }
      }
    );

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, [fetchAllData]);

  // Realtime subscriptions + 5s safety fallback poll
  useEffect(() => {
    const channel = supabase
      .channel("rayito-live-sync")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "event_config",
          filter: "id=eq.1",
        },
        (payload) => {
          if (payload.new && typeof payload.new === "object") {
            setEventConfig(payload.new as EventConfig);
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "participants" },
        () => {
          void fetchAllData();
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "wishes" },
        () => {
          void fetchAllData();
        }
      )
      .subscribe();

    const poll = setInterval(() => {
      void fetchAllData();
    }, 5000);

    return () => {
      void supabase.removeChannel(channel);
      clearInterval(poll);
    };
  }, [fetchAllData]);

  const handleRegisterGuest = useCallback(
    async (name: string): Promise<void> => {
      const { data, error } = await supabase.rpc("register_participant", {
        p_name: name,
      });
      if (error) throw new Error(error.message);
      const created = data as GuestSession;
      saveGuestSession(created);
      await fetchAllData();
    },
    [fetchAllData, saveGuestSession]
  );

  const handleLoginStaff = useCallback(
    async (username: string, password: string): Promise<void> => {
      const email = resolveLoginEmail(username);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        throw new Error("Usuario o contraseña incorrectos.");
      }

      const role = extractAuthRole(
        data.user?.app_metadata as Record<string, unknown>
      );
      setAuthRole(role);

      // If parents log in, restore their linked participant session if Admin assigned them one
      if (role === "papas") {
        const { data: linkedSession } = await supabase.rpc(
          "get_my_participant_session"
        );
        if (linkedSession && typeof linkedSession === "object") {
          saveGuestSession(linkedSession as GuestSession);
          await fetchAllData();
          return;
        }
        if (!guestSession) {
          await handleRegisterGuest("Papás");
          return;
        }
      }

      await fetchAllData();
    },
    [fetchAllData, guestSession, handleRegisterGuest]
  );

  const handleSignOutStaff = useCallback(async () => {
    await supabase.auth.signOut();
    setAuthRole(null);
    setAdminPreviewGuest(false);
  }, []);

  const handleVote = useCallback(
    async (choice: GenderChoice) => {
      if (!guestSession) return;
      const { data, error } = await supabase.rpc("cast_participant_vote", {
        p_participant_id: guestSession.id,
        p_token: guestSession.token,
        p_vote: choice,
      });
      if (error) throw new Error(error.message);

      const updatedRow = data as Participant;
      saveGuestSession({
        ...guestSession,
        vote: updatedRow.vote,
      });
      setIsChangingVote(false);
      setShowIntroVideo(true);
      await fetchAllData();
    },
    [fetchAllData, guestSession, saveGuestSession]
  );

  const handleSendWish = useCallback(
    async (message: string) => {
      if (!guestSession) return;
      const { error } = await supabase.from("wishes").insert({
        participant_id: guestSession.id,
        author_name: guestSession.name,
        author_vote: guestSession.vote,
        message,
        is_hidden: false,
      });
      if (error) throw new Error(error.message);
      await fetchAllData();
    },
    [fetchAllData, guestSession]
  );

  const handleFinalizeReveal = useCallback(async () => {
    const { data, error } = await supabase.rpc("finalize_reveal_if_ready");
    if (!error && data) {
      setEventConfig(data as EventConfig);
    }
  }, []);

  const { boyCount, girlCount } = useMemo(() => {
    let boy = 0;
    let girl = 0;
    for (const p of participants) {
      if (p.vote === "boy") boy += 1;
      if (p.vote === "girl") girl += 1;
    }
    return { boyCount: boy, girlCount: girl };
  }, [participants]);

  const myWishes = useMemo(() => {
    if (!guestSession) return [];
    return wishes.filter((w) => w.participant_id === guestSession.id);
  }, [guestSession, wishes]);

  const isAdmin = authRole === "admin";
  const isParents = authRole === "papas" || guestSession?.role === "papas";

  const accentGender: GenderChoice | null =
    eventConfig?.phase === "revealed" && eventConfig.revealed_gender
      ? eventConfig.revealed_gender
      : guestSession?.vote ?? null;

  if (loading || !eventConfig) {
    return (
      <main className="relative min-h-[100dvh] flex flex-col items-center justify-center px-4">
        <SunnyBackdrop />
        <div className="relative z-10 flex flex-col items-center gap-4 text-center">
          <RayitoSun size="md" mood="happy" />
          <div className="inline-flex items-center gap-2 rounded-full bg-sun-100 border border-sun-300 px-4 py-2 text-sm font-bold text-cocoa-900">
            <Loader2 className="w-4 h-4 animate-spin text-sun-600" />
            Cargando Nuestro Rayito de Sol...
          </div>
        </div>
      </main>
    );
  }

  // Admin full control view (unless previewing guest view)
  if (isAdmin && !adminPreviewGuest) {
    return (
      <main className="relative min-h-[100dvh]">
        <SunnyBackdrop />
        <AdminDashboard
          eventConfig={eventConfig}
          participants={participants}
          wishes={wishes}
          onRefreshAll={fetchAllData}
          onPreviewGuest={async () => {
            if (!guestSession) {
              await handleRegisterGuest("Admin");
            }
            setAdminPreviewGuest(true);
          }}
          onSignOut={handleSignOutStaff}
        />
      </main>
    );
  }

  return (
    <main className="relative min-h-[100dvh]">
      <SunnyBackdrop accentGender={accentGender} />

      {/* Top quick return bar when Admin is previewing or Papás want to sign out */}
      {(isAdmin || authRole === "papas") && (
        <div className="relative z-30 flex justify-center pt-3 px-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/90 border border-sun-300 px-4 py-1.5 shadow-sm text-xs font-bold text-cocoa-900">
            {isAdmin ? (
              <button
                type="button"
                onClick={() => setAdminPreviewGuest(false)}
                className="inline-flex items-center gap-1.5 text-sun-600 hover:text-cocoa-900"
              >
                <Shield className="w-3.5 h-3.5" />
                Volver al Panel Admin
              </button>
            ) : (
              <>
                <span>💛 Sesión de Papás activa</span>
                <button
                  type="button"
                  onClick={handleSignOutStaff}
                  className="inline-flex items-center gap-1 text-cocoa-700 hover:text-red-700 ml-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Salir
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Countdown takeover across ALL guest & parent screens */}
      {eventConfig.phase === "countdown" && eventConfig.countdown_ends_at && (
        <CountdownOverlay
          endsAt={eventConfig.countdown_ends_at}
          durationSeconds={eventConfig.countdown_duration_seconds}
          onCountdownComplete={handleFinalizeReveal}
        />
      )}

      {/* Main Flow */}
      {!guestSession ? (
        <WelcomeScreen
          onRegisterGuest={handleRegisterGuest}
          onLoginStaff={handleLoginStaff}
        />
      ) : eventConfig.phase === "revealed" && eventConfig.revealed_gender ? (
        <RevealScreen
          participantName={guestSession.name}
          userVote={guestSession.vote}
          revealedGender={eventConfig.revealed_gender}
          revealVideoUrl={eventConfig.reveal_video_url}
          boyCount={boyCount}
          girlCount={girlCount}
          wishes={wishes}
          onSendWish={handleSendWish}
        />
      ) : !guestSession.vote || isChangingVote ? (
        <VoteScreen
          participantName={guestSession.name}
          currentVote={guestSession.vote}
          boyCount={boyCount}
          girlCount={girlCount}
          onVote={handleVote}
        />
      ) : showIntroVideo ? (
        <IntroVideoModal
          videoUrl={eventConfig.intro_video_url}
          participantName={guestSession.name}
          vote={guestSession.vote}
          onContinue={() => setShowIntroVideo(false)}
        />
      ) : (
        <WaitingRoom
          participantName={guestSession.name}
          vote={guestSession.vote}
          boyCount={boyCount}
          girlCount={girlCount}
          hasIntroVideo={Boolean(eventConfig.intro_video_url)}
          myWishes={myWishes}
          onReplayIntro={() => setShowIntroVideo(true)}
          onChangeVote={() => setIsChangingVote(true)}
          onSendWish={handleSendWish}
        />
      )}

      {/* Live Wishes Button & Memory Book for Parents (and Admin preview) */}
      {(isParents || isAdmin) && guestSession && (
        <ParentsWishesDrawer wishes={wishes} />
      )}
    </main>
  );
}
