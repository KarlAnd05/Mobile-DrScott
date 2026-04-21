import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { MessageCircle, ClipboardList, Settings, User, LogOut, Heart } from "lucide-react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { HOME_REMINDERS, pickRandomReminder } from "../lib/wellnessReminders";

const DAILY_REMINDER_STORAGE_KEY = "askdrscott.daily_reminder";
const REMINDER_REFRESH_MS = 24 * 60 * 60 * 1000;

const buildDailyReminderEntry = (previousReminder = "") => {
  let nextReminder = pickRandomReminder(HOME_REMINDERS);

  if (HOME_REMINDERS.length > 1 && nextReminder === previousReminder) {
    while (nextReminder === previousReminder) {
      nextReminder = pickRandomReminder(HOME_REMINDERS);
    }
  }

  return {
    text: nextReminder,
    updatedAt: Date.now()
  };
};

const readDailyReminderEntry = () => {
  if (typeof window === "undefined") {
    return buildDailyReminderEntry();
  }

  try {
    const raw = window.localStorage.getItem(DAILY_REMINDER_STORAGE_KEY);
    if (!raw) {
      const nextEntry = buildDailyReminderEntry();
      window.localStorage.setItem(DAILY_REMINDER_STORAGE_KEY, JSON.stringify(nextEntry));
      return nextEntry;
    }

    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.text === "string" &&
      typeof parsed.updatedAt === "number" &&
      Date.now() - parsed.updatedAt < REMINDER_REFRESH_MS
    ) {
      return parsed;
    }

    const nextEntry = buildDailyReminderEntry(parsed?.text ?? "");
    window.localStorage.setItem(DAILY_REMINDER_STORAGE_KEY, JSON.stringify(nextEntry));
    return nextEntry;
  } catch {
    return buildDailyReminderEntry();
  }
};

function HomeScreen({ userName, profilePhoto, locale, onNavigate, onSignOut }) {
  const isFrench = locale === "fr";
  const [dailyReminder, setDailyReminder] = useState(() => readDailyReminderEntry().text);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const syncReminder = () => {
      const nextEntry = readDailyReminderEntry();
      setDailyReminder(nextEntry.text);
      return nextEntry;
    };

    const scheduleNextRefresh = () => {
      const currentEntry = syncReminder();
      const elapsed = Date.now() - currentEntry.updatedAt;
      const timeoutMs = Math.max(0, REMINDER_REFRESH_MS - elapsed);

      return window.setTimeout(() => {
        const refreshedEntry = buildDailyReminderEntry(currentEntry.text);
        try {
          window.localStorage.setItem(DAILY_REMINDER_STORAGE_KEY, JSON.stringify(refreshedEntry));
        } catch {
          // Ignore storage issues and still update local state.
        }
        setDailyReminder(refreshedEntry.text);
        timeoutId = scheduleNextRefresh();
      }, timeoutMs);
    };

    let timeoutId = scheduleNextRefresh();

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, []);

  return jsxs("div", { className: "min-h-screen sm:min-h-0 bg-[#FFFFFF]", children: [
    jsxs("div", { className: "bg-[#0096C7] text-white px-6 py-8 rounded-b-[24px]", children: [
      jsxs("div", { className: "flex items-center justify-between mb-4", children: [
        jsxs("div", { className: "flex-1", children: [
          jsx("p", { className: "text-white/80 text-[14px] mb-1", children: isFrench ? "Bon retour," : "Welcome back," }),
          jsx("h1", { className: "text-[26px]", children: userName })
        ] }),
        jsx(
          "button",
          {
            onClick: () => onNavigate("editProfile"),
            className: "w-12 h-12 bg-white/20 rounded-full flex items-center justify-center overflow-hidden hover:bg-white/30 transition-colors",
            children: profilePhoto
              ? jsx("img", { src: profilePhoto, alt: isFrench ? "Photo de profil" : "Profile photo", className: "w-full h-full object-cover" })
              : jsx(User, { className: "w-6 h-6" })
          }
        )
      ] }),
      jsx("p", { className: "text-white/90 text-[15px]", children: isFrench ? "Comment vous sentez-vous aujourd'hui ?" : "How are you feeling today?" })
    ] }),
    jsxs("div", { className: "px-6 py-8", children: [
      jsxs("div", { className: "space-y-4 mb-8", children: [
        jsx(Card, { className: "p-6 bg-[#F4FBFD] border border-[#B9E3F0] rounded-[16px] shadow-sm min-h-[172px]", children: jsxs("div", { className: "flex items-start gap-4 h-full", children: [
          jsx("div", { className: "w-14 h-14 bg-[#0096C7]/10 rounded-full flex items-center justify-center shrink-0", children: jsx(Heart, { className: "w-7 h-7 text-[#0096C7]" }) }),
          jsxs("div", { className: "flex-1", children: [
            jsx("p", { className: "text-[#0096C7] text-[14px] mb-2", children: isFrench ? "Rappel du jour" : "Daily Reminder" }),
            jsx("p", { className: "text-[#3F3F46] text-[15px] leading-relaxed", children: dailyReminder })
          ] })
        ] }) }),
        jsx(
          Card,
          {
            className: "p-6 bg-white border border-[#D9D9D9] rounded-[16px] shadow-sm cursor-pointer hover:shadow-md transition-shadow",
            onClick: () => onNavigate("coachSelection"),
            children: jsxs("div", { className: "flex items-start gap-4", children: [
              jsx("div", { className: "w-14 h-14 bg-[#0096C7]/10 rounded-full flex items-center justify-center shrink-0", children: jsx(MessageCircle, { className: "w-7 h-7 text-[#0096C7]" }) }),
              jsxs("div", { className: "flex-1", children: [
                jsx("h3", { className: "text-[18px] text-[#0096C7] mb-2", children: isFrench ? "Discuter avec un coach" : "Chat with a Coach" }),
                jsx("p", { className: "text-[#767676] text-[14px] leading-relaxed", children: isFrench ? "Obtenez un accompagnement personnalise avec nos coachs bien-etre" : "Get personalized support from our wellness coaches" })
              ] })
            ] })
          }
        ),
        jsx(
          Card,
          {
            className: "p-6 bg-white border border-[#D9D9D9] rounded-[16px] shadow-sm cursor-pointer hover:shadow-md transition-shadow",
            onClick: () => onNavigate("quiz"),
            children: jsxs("div", { className: "flex items-start gap-4", children: [
              jsx("div", { className: "w-14 h-14 bg-[#0096C7]/10 rounded-full flex items-center justify-center shrink-0", children: jsx(ClipboardList, { className: "w-7 h-7 text-[#0096C7]" }) }),
              jsxs("div", { className: "flex-1", children: [
                jsx("h3", { className: "text-[18px] text-[#0096C7] mb-2", children: isFrench ? "Faire le quiz d'anxiete" : "Take the Anxiety Quiz" }),
                jsx("p", { className: "text-[#767676] text-[14px] leading-relaxed", children: isFrench ? "Suivez votre bien-etre mental avec notre evaluation" : "Track your mental wellness with our assessment" })
              ] })
            ] })
          }
        ),
      ] }),
      jsxs("div", { className: "border-t border-[#D9D9D9] pt-6 space-y-3", children: [
        jsxs(
          Button,
          {
            onClick: () => onNavigate("editProfile"),
            variant: "outline",
            className: "w-full justify-start border-[#D9D9D9] text-[#767676] hover:bg-[#F2F2F2] rounded-[12px] h-[52px] text-[15px]",
            children: [
              jsx(Settings, { className: "w-5 h-5 mr-3" }),
              isFrench ? "Parametres personnels" : "Personal Settings"
            ]
          }
        ),
        jsxs(
          Button,
          {
            onClick: () => onNavigate("privacy"),
            variant: "outline",
            className: "w-full justify-start border-[#D9D9D9] text-[#767676] hover:bg-[#F2F2F2] rounded-[12px] h-[52px] text-[15px]",
            children: [
              jsx(Settings, { className: "w-5 h-5 mr-3" }),
              isFrench ? "Confidentialite" : "Privacy Controls"
            ]
          }
        ),
        jsxs(
          Button,
          {
            onClick: onSignOut,
            variant: "outline",
            className: "w-full justify-start border-[#D9D9D9] text-[#767676] hover:bg-[#F2F2F2] rounded-[12px] h-[52px] text-[15px]",
            children: [
              jsx(LogOut, { className: "w-5 h-5 mr-3" }),
              isFrench ? "Se deconnecter" : "Sign Out"
            ]
          }
        )
      ] })
    ] })
  ] });
}
export {
  HomeScreen
};
