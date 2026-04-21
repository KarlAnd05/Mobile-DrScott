import { useState } from "react";
import { ChevronLeft, Mail, ShieldCheck } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { api } from "../lib/api";
import { toast } from "sonner";

function EmailVerificationScreen({ email = "", locale, onNavigate, onVerified }) {
  const [verificationEmail, setVerificationEmail] = useState(email);
  const [code, setCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const isFrench = locale === "fr";

  const handleVerify = async (event) => {
    event.preventDefault();

    if (!verificationEmail.trim() || !code.trim()) {
      toast.error(isFrench ? "Entrez votre email et le code." : "Please enter your email and the code.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await api.verifyEmailCode({
        email: verificationEmail.trim(),
        code: code.trim()
      });

      toast.success(isFrench ? "Email verifie." : "Email verified successfully.");
      await onVerified({
        authResponse: response,
        email: verificationEmail.trim(),
        locale
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : isFrench ? "Verification impossible." : "Unable to verify email.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    if (!verificationEmail.trim()) {
      toast.error(isFrench ? "Entrez d'abord votre email." : "Please enter your email first.");
      return;
    }

    setIsResending(true);

    try {
      const response = await api.resendEmailVerificationCode({
        email: verificationEmail.trim()
      });

      toast.success(
        response?.message ||
        (isFrench ? "Un nouveau code a ete envoye." : "A new verification code has been sent.")
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : isFrench ? "Impossible d'envoyer un nouveau code." : "Unable to resend verification code.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen sm:min-h-0 bg-[#FFFFFF]">
      <div className="bg-[#0096C7] text-white px-6 py-6 flex items-center gap-4 rounded-b-[24px]">
        <button
          onClick={() => onNavigate("signup")}
          className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors"
          type="button"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-[22px]">{isFrench ? "Verifier votre email" : "Verify Your Email"}</h1>
      </div>

      <div className="px-6 py-8 space-y-6">
        <div className="rounded-[16px] bg-[#EAF7FC] p-5 text-[#1F2937]">
          <div className="flex items-center gap-3 mb-3">
            <ShieldCheck className="w-5 h-5 text-[#0096C7]" />
            <p className="text-[16px] font-medium">
              {isFrench
                ? "Nous vous avons envoye un code a 4 chiffres par email."
                : "We sent a 4-digit verification code to your email."}
            </p>
          </div>
          <p className="text-[14px] text-[#52606D]">
            {isFrench
              ? "Entrez le code pour confirmer que cette adresse email vous appartient."
              : "Enter the code to confirm that this email address belongs to you."}
          </p>
        </div>

        <form onSubmit={handleVerify} className="space-y-5">
          <div>
            <Label className="text-[#767676] text-[14px] mb-2 block">Email *</Label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#767676]" />
              <Input
                type="email"
                value={verificationEmail}
                onChange={(event) => setVerificationEmail(event.target.value)}
                placeholder="your@email.com"
                className="pl-12 h-[52px] rounded-[12px] border-[#D9D9D9] text-[15px]"
                required
              />
            </div>
          </div>

          <div>
            <Label className="text-[#767676] text-[14px] mb-2 block">
              {isFrench ? "Code de verification *" : "Verification Code *"}
            </Label>
            <Input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 4))}
              placeholder={isFrench ? "Entrez le code a 4 chiffres" : "Enter the 4-digit code"}
              className="h-[52px] rounded-[12px] border-[#D9D9D9] text-[18px] tracking-[0.35em] text-center"
              required
            />
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#0096C7] hover:bg-[#0096C7]/90 text-white rounded-[12px] h-[52px] text-[16px] shadow-sm"
          >
            {isSubmitting
              ? isFrench ? "Verification..." : "Verifying..."
              : isFrench ? "Verifier mon email" : "Verify My Email"}
          </Button>
        </form>

        <div className="text-center">
          <button
            type="button"
            onClick={handleResendCode}
            disabled={isResending}
            className="text-[#0096C7] text-[14px] hover:underline disabled:opacity-60"
          >
            {isResending
              ? isFrench ? "Envoi..." : "Sending..."
              : isFrench ? "Renvoyer le code" : "Resend Code"}
          </button>
        </div>
      </div>
    </div>
  );
}

export { EmailVerificationScreen };
