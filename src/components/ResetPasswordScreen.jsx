import { useMemo, useState } from "react";
import { ChevronLeft, Lock } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { api } from "../lib/api";
import { toast } from "sonner";

function ResetPasswordScreen({ onNavigate, onSignIn }) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { token, email } = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      token: params.get("token") ?? "",
      email: params.get("email") ?? ""
    };
  }, []);

  const clearResetQuery = () => {
    window.history.replaceState({}, document.title, window.location.pathname);
  };

  const navigateToLogin = () => {
    clearResetQuery();
    onNavigate("login");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      toast.error("Invalid or incomplete reset link.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      await api.resetPassword({
        token,
        newPassword,
        confirmPassword
      });

      if (!email) {
        toast.success("Password updated. Please sign in.");
        navigateToLogin();
        return;
      }

      const loginResponse = await api.login({
        email,
        password: newPassword
      });

      clearResetQuery();
      toast.success("Password reset and signed in.");
      await onSignIn({
        authResponse: loginResponse,
        email
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to reset password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen sm:min-h-0 bg-[#FFFFFF]">
      <div className="bg-[#0E4D92] text-white px-6 py-6 flex items-center gap-4 rounded-b-[24px]">
        <button
          onClick={navigateToLogin}
          className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors"
          type="button"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-[22px]">Reset Password</h1>
      </div>

      <div className="px-6 py-8">
        {!token ? (
          <div className="space-y-4">
            <p className="text-[#767676] text-[15px]">This reset link is invalid or has expired.</p>
            <Button
              type="button"
              onClick={navigateToLogin}
              className="w-full bg-[#0E4D92] hover:bg-[#0E4D92]/90 text-white rounded-[12px] h-[52px] text-[16px]"
            >
              Back to Sign In
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label className="text-[#767676] text-[14px] mb-2 block">New Password *</Label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#767676]" />
                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter your new password"
                  className="pl-12 h-[52px] rounded-[12px] border-[#D9D9D9] text-[15px]"
                  required
                />
              </div>
            </div>

            <div>
              <Label className="text-[#767676] text-[14px] mb-2 block">Confirm Password *</Label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#767676]" />
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your new password"
                  className="pl-12 h-[52px] rounded-[12px] border-[#D9D9D9] text-[15px]"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#0E4D92] hover:bg-[#0E4D92]/90 text-white rounded-[12px] h-[52px] text-[16px] shadow-sm mt-8"
            >
              {isSubmitting ? "Please wait..." : "Update Password"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

export { ResetPasswordScreen };

