import type { GenderChoice } from "./types";

export interface GenderThemeTokens {
  label: string;
  articleLabel: string;
  teamLabel: string;
  emoji: string;
  cardClass: string;
  badgeClass: string;
  accentButtonClass: string;
  ringClass: string;
  progressBarClass: string;
  softPanelClass: string;
  textAccentClass: string;
  confettiColors: string[];
}

export function getGenderTheme(gender: GenderChoice | null | undefined): GenderThemeTokens {
  if (gender === "girl") {
    return {
      label: "Niña",
      articleLabel: "una hermosa Niña",
      teamLabel: "Team Niña",
      emoji: "🎀",
      cardClass:
        "bg-gradient-to-br from-girl-50 via-girl-100 to-sun-50 border-girl-300 text-girl-700",
      badgeClass:
        "bg-girl-100 text-girl-700 border border-girl-200",
      accentButtonClass:
        "bg-gradient-to-r from-girl-200 via-girl-300 to-sun-300 text-cocoa-900 hover:brightness-105 shadow-md shadow-girl-200/60",
      ringClass: "ring-2 ring-girl-300/80 border-girl-300",
      progressBarClass: "bg-gradient-to-r from-girl-200 to-girl-300",
      softPanelClass: "bg-girl-50/85 border-girl-200",
      textAccentClass: "text-girl-700",
      confettiColors: ["#F8BBD0", "#F092B3", "#F5C242", "#FADF73", "#FFFDF4"],
    };
  }

  if (gender === "boy") {
    return {
      label: "Niño",
      articleLabel: "un hermoso Niño",
      teamLabel: "Team Niño",
      emoji: "🧸",
      cardClass:
        "bg-gradient-to-br from-boy-50 via-boy-100 to-sun-50 border-boy-300 text-boy-700",
      badgeClass:
        "bg-boy-100 text-boy-700 border border-boy-200",
      accentButtonClass:
        "bg-gradient-to-r from-boy-200 via-boy-300 to-sun-300 text-cocoa-900 hover:brightness-105 shadow-md shadow-boy-200/60",
      ringClass: "ring-2 ring-boy-300/80 border-boy-300",
      progressBarClass: "bg-gradient-to-r from-boy-200 to-boy-300",
      softPanelClass: "bg-boy-50/85 border-boy-200",
      textAccentClass: "text-boy-700",
      confettiColors: ["#B6DDF8", "#7BBCEB", "#F5C242", "#FADF73", "#FFFDF4"],
    };
  }

  return {
    label: "Sorpresa",
    articleLabel: "nuestro Rayito de Sol",
    teamLabel: "Rayito de Sol",
    emoji: "☀️",
    cardClass:
      "bg-gradient-to-br from-sun-50 via-sun-100 to-sun-200/60 border-sun-300 text-cocoa-900",
    badgeClass:
      "bg-sun-100 text-cocoa-800 border border-sun-300",
    accentButtonClass: "sun-button-primary",
    ringClass: "ring-2 ring-sun-300 border-sun-300",
    progressBarClass: "bg-gradient-to-r from-sun-300 to-sun-400",
    softPanelClass: "bg-sun-50/90 border-sun-200",
    textAccentClass: "text-sun-600",
    confettiColors: ["#FADF73", "#F5C242", "#E5A229", "#FFFDF4", "#F8BBD0", "#B6DDF8"],
  };
}
