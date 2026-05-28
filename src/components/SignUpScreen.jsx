import { useEffect, useState } from "react";
import { ChevronLeft, Mail, Lock, User } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { api } from "../lib/api";
import { toast } from "sonner";

function SignUpScreen({ onSignUp, onRegisterNeedsVerification, onNavigate, initialMode }) {
  const [isSignUp, setIsSignUp] = useState(initialMode !== "login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [displayNameError, setDisplayNameError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSendingReset, setIsSendingReset] = useState(false);

  useEffect(() => {
    setIsSignUp(initialMode !== "login");
  }, [initialMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedDisplayName = displayName.trim();
    if (isSignUp && !trimmedDisplayName) {
      setDisplayNameError("Display name is required.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (isSignUp) {
        const response = await api.register({
          fullName,
          displayName: trimmedDisplayName,
          email,
          password,
          confirmPassword
        });

        toast.success(
          response?.message ||
          "Account created. Check your email for the verification code."
        );
        setPassword("");
        setConfirmPassword("");
        await onRegisterNeedsVerification?.({
          authResponse: response,
          email,
          fallbackDisplayName: trimmedDisplayName
        });
      } else {
        try {
          const response = await api.login({ email, password });
          toast.success("Signed in successfully.");
          await onSignUp({
            authResponse: response,
            email,
            fallbackDisplayName: displayName || fullName.split(" ")[0]
          });
        } catch (error) {
          if (error instanceof Error && error?.data?.code === "EMAIL_NOT_CONFIRMED") {
            toast.error("Please verify your email before signing in.");
            await onRegisterNeedsVerification?.({
              email,
              fallbackDisplayName: displayName || fullName.split(" ")[0]
            });
            return;
          }

          throw error;
        }
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to authenticate at this time.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      toast.error("Please enter your email first.");
      return;
    }

    setIsSendingReset(true);

    try {
      await api.requestPasswordReset({ email: email.trim() });
      toast.success("If this account exists, a reset link has been sent.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to send reset link.");
    } finally {
      setIsSendingReset(false);
    }
  };

  return (
    <div className="min-h-screen sm:min-h-0 bg-[#FFFFFF]">
      <div className="bg-[#0E4D92] text-white px-6 py-6 flex items-center gap-4 rounded-b-[24px]">
        <button
          onClick={() => onNavigate("welcome")}
          className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors"
          type="button"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-[22px]">{isSignUp ? "Create Account" : "Sign In"}</h1>
      </div>

      <div className="px-6 py-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          {isSignUp && (
            <div>
              <Label className="text-[#767676] text-[14px] mb-2 block">Full Name *</Label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#767676]" />
                <Input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="pl-12 h-[52px] rounded-[12px] border-[#D9D9D9] text-[15px]"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <Label className="text-[#767676] text-[14px] mb-2 block">Email *</Label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#767676]" />
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="pl-12 h-[52px] rounded-[12px] border-[#D9D9D9] text-[15px]"
                required
              />
            </div>
          </div>

          <div>
            <Label className="text-[#767676] text-[14px] mb-2 block">Password *</Label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#767676]" />
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSignUp ? "Create a password" : "Enter your password"}
                className="pl-12 h-[52px] rounded-[12px] border-[#D9D9D9] text-[15px]"
                required
              />
            </div>
            {!isSignUp && (
              <div className="mt-2 text-right">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={isSendingReset}
                  className="text-[#0E4D92] text-[13px] hover:underline disabled:opacity-60"
                >
                  {isSendingReset ? "Sending..." : "Forgot Password?"}
                </button>
              </div>
            )}
          </div>

          {isSignUp && (
            <>
              <div>
                <Label className="text-[#767676] text-[14px] mb-2 block">Confirm Password *</Label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#767676]" />
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    className="pl-12 h-[52px] rounded-[12px] border-[#D9D9D9] text-[15px]"
                    required
                  />
                </div>
              </div>

              <div>
                <Label className="text-[#767676] text-[14px] mb-2 block">Display Name *</Label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#767676]" />
                  <Input
                    type="text"
                    value={displayName}
                    onChange={(e) => {
                      setDisplayName(e.target.value);
                      if (displayNameError) {
                        setDisplayNameError("");
                      }
                    }}
                    onBlur={() => {
                      if (!displayName.trim()) {
                        setDisplayNameError("Display name is required.");
                      }
                    }}
                    placeholder="How should we address you?"
                    className="pl-12 h-[52px] rounded-[12px] border-[#D9D9D9] text-[15px]"
                    aria-invalid={displayNameError ? "true" : "false"}
                    required
                  />
                </div>
                {displayNameError && (
                  <p className="text-red-500 text-[13px] mt-2">{displayNameError}</p>
                )}
              </div>
            </>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#0E4D92] hover:bg-[#0E4D92]/90 text-white rounded-[12px] h-[52px] text-[16px] shadow-sm mt-8"
          >
            {isSubmitting ? "Please wait..." : isSignUp ? "Create Account" : "Sign In"}
          </Button>
        </form>

        <div className="text-center mt-6">
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-[#0E4D92] text-[14px] hover:underline"
            type="button"
          >
            {isSignUp ? "Already have an account? Sign in" : "Don't have an account? Sign up"}
          </button>
        </div>
      </div>
    </div>
  );
}

export { SignUpScreen };
