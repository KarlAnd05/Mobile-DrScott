import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { ChevronLeft, Brain, Check } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { api } from "../lib/api";
import { toast } from "sonner";

const FALLBACK_COACHES = [
  {
    coachId: 1,
    name: "General Mental Health Coach",
    description: "Holistic support for overall mental wellness and emotional well-being",
    isActive: true
  },
  {
    coachId: 2,
    name: "Worry & Anxiety Coach",
    description: "Specialized support for managing worry, stress, and anxious thoughts",
    isActive: true
  },
  {
    coachId: 3,
    name: "Relationships Coach",
    description: "Guidance for building healthy connections and navigating relationship challenges",
    isActive: true
  }
];

function CoachSelectionScreen({ onSelectCoach, onNavigate, userId, locale }) {
  const isFrench = locale === "fr";
  const [selectedCoachId, setSelectedCoachId] = useState(null);
  const [coaches, setCoaches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const loadCoaches = async () => {
      try {
        const response = await api.listCoaches();
        setCoaches(response.coaches);
      } catch (error) {
        setCoaches(FALLBACK_COACHES);
        toast.error(error instanceof Error ? error.message : isFrench ? "Impossible de charger les coachs" : "Failed to load coaches");
      } finally {
        setIsLoading(false);
      }
    };
    loadCoaches();
  }, []);
  const handleStartChat = async () => {
    const coach = coaches.find((c) => c.coachId === selectedCoachId);
    if (!coach) {
      toast.error(isFrench ? "Veuillez selectionner un coach." : "Please select a coach.");
      return;
    }
    try {
      await api.startChatSession({ userId, coachId: coach.coachId });
      onSelectCoach(coach);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : isFrench ? "Impossible de demarrer la session de chat" : "Unable to start chat session");
    }
  };
  return jsxs("div", { className: "min-h-screen sm:min-h-0 bg-[#FFFFFF]", children: [
    jsxs("div", { className: "bg-[#0096C7] text-white px-6 py-6 flex items-center gap-4 rounded-b-[24px]", children: [
      jsx(
        "button",
        {
          onClick: () => onNavigate("home"),
          className: "w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors",
          children: jsx(ChevronLeft, { className: "w-6 h-6" })
        }
      ),
      jsx("h1", { className: "text-[22px]", children: isFrench ? "Choisissez votre coach" : "Choose Your Coach" })
    ] }),
    jsxs("div", { className: "px-6 py-8", children: [
      jsx("p", { className: "text-[#767676] text-[15px] leading-relaxed mb-6", children: isFrench ? "Selectionnez le coach bien-etre qui correspond le mieux a vos besoins." : "Select a wellness coach who best matches your needs." }),
      jsxs("div", { className: "space-y-4 mb-8", children: [
        isLoading && jsx("p", { className: "text-[#767676]", children: isFrench ? "Chargement des coachs..." : "Loading coaches..." }),
        !isLoading && coaches.length === 0 && jsx("p", { className: "text-[#767676]", children: isFrench ? "Aucun coach actif disponible." : "No active coaches are available." }),
        coaches.map((coach) => {
          const isSelected = selectedCoachId === coach.coachId;
          return jsx(
            Card,
            {
              onClick: () => setSelectedCoachId(coach.coachId),
              className: `p-5 cursor-pointer rounded-[16px] shadow-sm transition-all ${isSelected ? "bg-[#0096C7] border-[#0096C7] shadow-md" : "bg-white border-[#D9D9D9] hover:shadow-md"}`,
              children: jsxs("div", { className: "flex items-start gap-4", children: [
                jsx(
                  "div",
                  {
                    className: `w-14 h-14 rounded-full flex items-center justify-center shrink-0 ${isSelected ? "bg-white/20" : "bg-[#F2F2F2]"}`,
                    children: jsx(Brain, { className: `w-7 h-7 ${isSelected ? "text-white" : "text-[#0096C7]"}` })
                  }
                ),
                jsxs("div", { className: "flex-1", children: [
                  jsx("h3", { className: `text-[17px] mb-2 ${isSelected ? "text-white" : "text-[#0096C7]"}`, children: coach.name }),
                  jsx("p", { className: `text-[14px] leading-relaxed ${isSelected ? "text-white/90" : "text-[#767676]"}`, children: coach.description || (isFrench ? "Un accompagnement personnalise pour votre bien-etre." : "Personalized support for your wellness journey.") })
                ] }),
                isSelected && jsx("div", { className: "w-6 h-6 bg-white rounded-full flex items-center justify-center shrink-0", children: jsx(Check, { className: "w-4 h-4 text-[#0096C7]" }) })
              ] })
            },
            coach.coachId
          );
        })
      ] }),
      jsx(
        Button,
        {
          onClick: handleStartChat,
          disabled: !selectedCoachId || isLoading,
          className: "w-full bg-[#0096C7] hover:bg-[#0096C7]/90 text-white rounded-[12px] h-[52px] text-[16px] shadow-sm disabled:opacity-50",
          children: isFrench ? "Demarrer le chat" : "Start Chat"
        }
      )
    ] })
  ] });
}
export {
  CoachSelectionScreen
};

