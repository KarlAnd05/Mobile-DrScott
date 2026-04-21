import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { ChevronLeft, CheckCircle2 } from "lucide-react";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Label } from "./ui/label";
import { Card } from "./ui/card";
const questions = [
  {
    id: 1,
    question: "How often have you felt nervous, anxious, or on edge?",
    options: [
      { value: "0", label: "Not at all" },
      { value: "1", label: "Several days" },
      { value: "2", label: "More than half the days" },
      { value: "3", label: "Nearly every day" }
    ]
  },
  {
    id: 2,
    question: "How often have you been unable to stop or control worrying?",
    options: [
      { value: "0", label: "Not at all" },
      { value: "1", label: "Several days" },
      { value: "2", label: "More than half the days" },
      { value: "3", label: "Nearly every day" }
    ]
  },
  {
    id: 3,
    question: "How often have you been worrying too much about different things?",
    options: [
      { value: "0", label: "Not at all" },
      { value: "1", label: "Several days" },
      { value: "2", label: "More than half the days" },
      { value: "3", label: "Nearly every day" }
    ]
  },
  {
    id: 4,
    question: "How often have you had trouble relaxing?",
    options: [
      { value: "0", label: "Not at all" },
      { value: "1", label: "Several days" },
      { value: "2", label: "More than half the days" },
      { value: "3", label: "Nearly every day" }
    ]
  },
  {
    id: 5,
    question: "How often have you felt so restless that it's hard to sit still?",
    options: [
      { value: "0", label: "Not at all" },
      { value: "1", label: "Several days" },
      { value: "2", label: "More than half the days" },
      { value: "3", label: "Nearly every day" }
    ]
  }
];
function AnxietyQuiz({ onComplete, onNavigate, locale, isCompleting = false }) {
  const isFrench = locale === "fr";
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const progress = (currentQuestion + 1) / questions.length * 100;
  const question = questions[currentQuestion];
  const handleAnswer = (value) => {
    setAnswers({ ...answers, [question.id]: value });
  };
  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowResults(true);
    }
  };
  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };
  const calculateScore = () => {
    return Object.values(answers).reduce((sum, val) => sum + parseInt(val || "0"), 0);
  };
  const getScoreLevel = (score) => {
    if (score <= 4) return { level: isFrench ? "Minimal" : "Minimal", color: "#0096C7", description: isFrench ? "Votre niveau d'anxiete semble minimal." : "Your anxiety levels appear to be minimal." };
    if (score <= 9) return { level: isFrench ? "Leger" : "Mild", color: "#0096C7", description: isFrench ? "Vous pourriez ressentir une anxiete legere." : "You may be experiencing mild anxiety." };
    if (score <= 14) return { level: isFrench ? "Modere" : "Moderate", color: "#0096C7", description: isFrench ? "Vous pourriez ressentir une anxiete moderee." : "You may be experiencing moderate anxiety." };
    return { level: isFrench ? "Severe" : "Severe", color: "#0096C7", description: isFrench ? "Vous pourriez ressentir une anxiete severe." : "You may be experiencing severe anxiety." };
  };
  if (showResults) {
    const score = calculateScore();
    const scoreData = getScoreLevel(score);
    return jsxs("div", { className: "min-h-screen sm:min-h-0 bg-[#FFFFFF]", children: [
      jsx("div", { className: "bg-[#0096C7] text-white px-6 py-8 rounded-b-[24px]", children: jsxs("div", { className: "flex items-center gap-3 mb-2", children: [
        jsx("div", { className: "w-12 h-12 bg-white/20 rounded-full flex items-center justify-center", children: jsx(CheckCircle2, { className: "w-6 h-6" }) }),
        jsx("h1", { className: "text-[24px]", children: isFrench ? "Quiz termine" : "Quiz Complete" })
      ] }) }),
      jsxs("div", { className: "px-6 py-8", children: [
        jsxs(Card, { className: "p-6 bg-white border border-[#D9D9D9] rounded-[16px] shadow-sm mb-6", children: [
          jsxs("div", { className: "text-center mb-6", children: [
            jsx("div", { className: "w-24 h-24 bg-[#0096C7]/10 rounded-full flex items-center justify-center mx-auto mb-4", children: jsx("span", { className: "text-[#0096C7] text-[36px]", children: score }) }),
            jsxs("h2", { className: "text-[24px] text-[#0096C7] mb-2", children: [
              scoreData.level,
              isFrench ? " Anxiete" : " Anxiety"
            ] }),
            jsxs("p", { className: "text-[#767676] text-[15px]", children: [
              isFrench ? "Score : " : "Score: ",
              score,
              " out of 15"
            ] })
          ] }),
          jsx("div", { className: "bg-[#F2F2F2] rounded-[12px] p-5", children: jsx("p", { className: "text-[#767676] text-[14px] leading-relaxed", children: scoreData.description }) })
        ] }),
        jsxs("div", { className: "bg-[#F2F2F2] border border-[#D9D9D9] rounded-[16px] p-5 mb-6", children: [
          jsx("h3", { className: "text-[#0096C7] text-[16px] mb-3", children: isFrench ? "Et ensuite ?" : "What's Next?" }),
          jsx("p", { className: "text-[#767676] text-[14px] leading-relaxed mb-4", children: isFrench ? "Selon vos resultats, nous vous recommandons de continuer avec notre coach anxiete pour un accompagnement personnalise." : "Based on your results, we recommend continuing with our Anxiety Coach for personalized support and coping strategies." }),
          jsxs("ul", { className: "space-y-2 text-[#767676] text-[14px]", children: [
            jsxs("li", { className: "flex items-start gap-2", children: [
              jsx("span", { className: "text-[#0096C7] mt-1", children: "\u2022" }),
              jsx("span", { children: isFrench ? "Pratiquez la pleine conscience et la relaxation" : "Practice mindfulness and relaxation techniques" })
            ] }),
            jsxs("li", { className: "flex items-start gap-2", children: [
              jsx("span", { className: "text-[#0096C7] mt-1", children: "\u2022" }),
              jsx("span", { children: isFrench ? "Gardez un rythme regulier de sommeil et d'exercice" : "Maintain regular sleep and exercise routines" })
            ] }),
            jsxs("li", { className: "flex items-start gap-2", children: [
              jsx("span", { className: "text-[#0096C7] mt-1", children: "\u2022" }),
              jsx("span", { children: isFrench ? "Restez en lien avec des proches bienveillants" : "Connect with supportive friends and family" })
            ] })
          ] })
        ] }),
        jsxs("div", { className: "space-y-3", children: [
          jsx(
            Button,
            {
              onClick: onComplete,
              disabled: isCompleting,
              className: "w-full bg-[#0096C7] hover:bg-[#0096C7]/90 text-white rounded-[12px] h-[52px] text-[16px] shadow-sm",
              children: isCompleting ? isFrench ? "Ouverture du coach anxiete..." : "Opening Anxiety Coach..." : isFrench ? "Continuer avec le coach anxiete" : "Continue with Anxiety Coach"
            }
          ),
          jsx(
            Button,
            {
              onClick: () => onNavigate("home"),
              variant: "outline",
              className: "w-full border-[#D9D9D9] text-[#0096C7] hover:bg-[#F2F2F2] rounded-[12px] h-[52px] text-[16px]",
              children: isFrench ? "Retour a l'accueil" : "Return to Home"
            }
          )
        ] })
      ] })
    ] });
  }
  return jsxs("div", { className: "min-h-screen sm:min-h-0 bg-[#FFFFFF] flex flex-col", children: [
    jsxs("div", { className: "bg-[#0096C7] text-white px-6 py-6 flex items-center gap-4 rounded-b-[24px]", children: [
      jsx(
        "button",
        {
          onClick: () => onNavigate("home"),
          className: "w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors",
          children: jsx(ChevronLeft, { className: "w-6 h-6" })
        }
      ),
      jsx("h1", { className: "text-[22px]", children: isFrench ? "Evaluation de l'anxiete" : "Anxiety Assessment" })
    ] }),
    jsxs("div", { className: "px-6 py-6", children: [
      jsxs("div", { className: "mb-2 flex justify-between items-center", children: [
        jsxs("span", { className: "text-[#767676] text-[14px]", children: [
          isFrench ? "Question " : "Question ",
          currentQuestion + 1,
          isFrench ? " sur " : " of ",
          questions.length
        ] }),
        jsxs("span", { className: "text-[#0096C7] text-[14px]", children: [
          Math.round(progress),
          "%"
        ] })
      ] }),
      jsx(Progress, { value: progress, className: "h-2 bg-[#F2F2F2]" })
    ] }),
    jsxs("div", { className: "px-6 pb-6 space-y-6", children: [
      jsxs(Card, { className: "p-6 bg-white border border-[#D9D9D9] rounded-[16px] shadow-sm", children: [
        jsx("p", { className: "text-[#767676] text-[12px] mb-3", children: isFrench ? "Au cours des 2 dernieres semaines :" : "Over the last 2 weeks:" }),
        jsx("h2", { className: "text-[#0096C7] text-[18px] mb-6 leading-relaxed", children: question.question }),
        jsx(
          RadioGroup,
          {
            value: answers[question.id] || "",
            onValueChange: handleAnswer,
            className: "space-y-3",
            children: question.options.map((option) => jsxs(
              "div",
              {
                className: `flex items-center space-x-3 p-4 rounded-[12px] border-2 transition-colors cursor-pointer ${answers[question.id] === option.value ? "border-[#0096C7] bg-[#0096C7]/5" : "border-[#D9D9D9] hover:bg-[#F2F2F2]"}`,
                children: [
                  jsx(RadioGroupItem, { value: option.value, id: option.value }),
                  jsx(
                    Label,
                    {
                      htmlFor: option.value,
                      className: "flex-1 text-[#767676] text-[15px] cursor-pointer",
                      children: option.label
                    }
                  )
                ]
              },
              option.value
            ))
          }
        )
      ] }),
    jsxs("div", { className: "flex gap-3 pt-2", children: [
      currentQuestion > 0 && jsx(
        Button,
        {
          onClick: handlePrevious,
          variant: "outline",
          className: "flex-1 border-[#D9D9D9] text-[#0096C7] hover:bg-[#F2F2F2] rounded-[12px] h-[52px] text-[16px]",
          children: isFrench ? "Precedent" : "Previous"
        }
      ),
      jsx(
        Button,
        {
          onClick: handleNext,
          disabled: !answers[question.id],
          className: "flex-1 bg-[#0096C7] hover:bg-[#0096C7]/90 text-white rounded-[12px] h-[52px] text-[16px] shadow-sm disabled:opacity-50",
          children: currentQuestion < questions.length - 1 ? isFrench ? "Suivant" : "Next" : isFrench ? "Terminer" : "Complete"
        }
      )
    ] })
    ] })
  ] });
}
export {
  AnxietyQuiz
};

