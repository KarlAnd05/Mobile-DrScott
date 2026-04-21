import { jsx, jsxs } from "react/jsx-runtime";
import { MessageCircle, ClipboardList, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
function WelcomeScreen({ onNavigate, locale }) {
  const isFrench = locale === "fr";
  return jsxs("div", { className: "min-h-screen sm:min-h-0 bg-[#FFFFFF]", children: [
    jsxs("div", { className: "bg-[#0096C7] text-white px-6 py-8 rounded-b-[24px]", children: [
      jsxs("div", { className: "flex items-center gap-3 mb-2", children: [
        jsx("div", { className: "w-10 h-10 bg-white/20 rounded-full flex items-center justify-center", children: jsx(Sparkles, { className: "w-5 h-5" }) }),
        jsx("h1", { className: "text-[28px]", children: "Ask Dr Scott" })
      ] }),
      jsx("p", { className: "text-white/90 text-[15px] mt-2", children: isFrench ? "Votre compagnon de bien-etre mental" : "Your mental wellness companion" })
    ] }),
    jsxs("div", { className: "px-6 py-8", children: [
      jsxs("div", { className: "mb-8", children: [
        jsx("h2", { className: "text-[24px] text-[#0096C7] mb-3", children: isFrench ? "Bienvenue" : "Welcome" }),
        jsx("p", { className: "text-[#767676] text-[15px] leading-relaxed", children: isFrench ? "Explorez un accompagnement en sante mentale a votre rythme. Essayez nos fonctionnalites anonymement ou creez un compte pour une experience personnalisee." : "Explore mental wellness support at your own pace. Try our features anonymously or create an account for a personalized experience." })
      ] }),
      jsxs("div", { className: "space-y-4 mb-8", children: [
        jsx("h3", { className: "text-[18px] text-[#0096C7] mb-4", children: isFrench ? "Ce que nous proposons" : "What We Offer" }),
        jsx(
          Card,
          {
            className: "p-5 bg-white border border-[#D9D9D9] rounded-[16px] shadow-sm",
            children: jsxs("div", { className: "flex items-start gap-4", children: [
              jsx("div", { className: "w-12 h-12 bg-[#F2F2F2] rounded-full flex items-center justify-center shrink-0", children: jsx(MessageCircle, { className: "w-6 h-6 text-[#0096C7]" }) }),
              jsxs("div", { className: "flex-1", children: [
                jsx("h4", { className: "text-[16px] text-[#0096C7] mb-1", children: isFrench ? "Coachs bien-etre experts" : "Expert Wellness Coaches" }),
                jsx("p", { className: "text-[#767676] text-[14px] leading-relaxed", children: isFrench ? "Echangez avec des coachs specialises pour l'anxiete, les relations et le soutien en sante mentale." : "Connect with specialized coaches for anxiety, relationships, and general mental health support" })
              ] })
            ] })
          }
        ),
        jsx(
          Card,
          {
            className: "p-5 bg-white border border-[#D9D9D9] rounded-[16px] shadow-sm",
            children: jsxs("div", { className: "flex items-start gap-4", children: [
              jsx("div", { className: "w-12 h-12 bg-[#F2F2F2] rounded-full flex items-center justify-center shrink-0", children: jsx(ClipboardList, { className: "w-6 h-6 text-[#0096C7]" }) }),
              jsxs("div", { className: "flex-1", children: [
                jsx("h4", { className: "text-[16px] text-[#0096C7] mb-1", children: isFrench ? "Evaluations personnalisees" : "Personalized Assessments" }),
                jsx("p", { className: "text-[#767676] text-[14px] leading-relaxed", children: isFrench ? "Suivez votre bien-etre mental avec notre quiz d'anxiete et obtenez des conseils adaptes." : "Track your mental wellness with our anxiety quiz and get tailored insights" })
              ] })
            ] })
          }
        )
      ] }),
      jsx("div", { className: "bg-[#F2F2F2] border border-[#D9D9D9] rounded-[16px] p-5 mb-8", children: jsxs("p", { className: "text-[#767676] text-[14px] leading-relaxed", children: [
        jsx("span", { className: "text-[#0096C7]", children: isFrench ? "\u{1F512} Securise et prive :" : "\u{1F512} Secure & Private:" }),
        isFrench ? " Creez un compte pour acceder a un accompagnement personnalise. Vos conversations et donnees restent privees et securisees." : " Create an account to access personalized wellness support. Your conversations and data are private and secure."
      ] }) }),
      jsxs("div", { className: "space-y-3", children: [
        jsx(
          Button,
          {
            onClick: () => onNavigate("signup"),
            className: "w-full bg-[#0096C7] hover:bg-[#0096C7]/90 text-white rounded-[12px] h-[52px] text-[16px] shadow-sm",
            children: isFrench ? "Creer un compte" : "Create Account"
          }
        ),
        jsx(
          Button,
          {
            onClick: () => onNavigate("login"),
            variant: "outline",
            className: "w-full border-2 border-[#D9D9D9] text-[#0096C7] hover:bg-[#F2F2F2] rounded-[12px] h-[52px] text-[16px]",
            children: isFrench ? "Se connecter" : "Log In"
          }
        )
      ] })
    ] })
  ] });
}
export {
  WelcomeScreen
};

