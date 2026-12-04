export type GenderChoice = "boy" | "girl";
export type EventPhase = "waiting" | "countdown" | "revealed";
export type UserRole = "invitado" | "papas" | "admin";

export interface EventConfig {
  id: number;
  title: string;
  phase: EventPhase;
  countdown_duration_seconds: number;
  countdown_started_at: string | null;
  countdown_ends_at: string | null;
  intro_video_url: string | null;
  revealed_gender: GenderChoice | null;
  reveal_video_url: string | null;
  updated_at: string;
}

export interface EventSecrets {
  id: number;
  secret_gender: GenderChoice | null;
  boy_reveal_video_url: string | null;
  girl_reveal_video_url: string | null;
  updated_at: string;
}

export interface Participant {
  id: string;
  name: string;
  vote: GenderChoice | null;
  role: UserRole;
  auth_user_id?: string | null;
  login_username?: string | null;
  created_at: string;
  updated_at: string;
}

export interface GuestSession {
  id: string;
  name: string;
  role: UserRole;
  vote: GenderChoice | null;
  token: string;
}

export interface Wish {
  id: string;
  participant_id: string | null;
  author_name: string;
  author_vote: GenderChoice | null;
  message: string;
  is_hidden: boolean;
  created_at: string;
}
