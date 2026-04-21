import { useEffect, useState } from "react";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { SignUpScreen } from "./components/SignUpScreen";
import { HomeScreen } from "./components/HomeScreen";
import { CoachSelectionScreen } from "./components/CoachSelectionScreen";
import { ChatInterface } from "./components/ChatInterface";
import { AnxietyQuiz } from "./components/AnxietyQuiz";
import { ConversationHistory } from "./components/ConversationHistory";
import { EditProfile } from "./components/EditProfile";
import { PrivacyControls } from "./components/PrivacyControls";
import { ResetPasswordScreen } from "./components/ResetPasswordScreen";
import { EmailVerificationScreen } from "./components/EmailVerificationScreen";
import { Toaster } from "./components/ui/sonner";
import { api, clearAuthToken, setAuthToken } from "./lib/api";
import { toast } from "sonner";

const PROFILE_CACHE_KEY = "askdrscott.profile_cache_v1";

const firstNonEmptyString = (...values) => values.find((value) => typeof value === "string" && value.trim().length > 0)?.trim() ?? "";

const fallbackDisplayNameFromEmail = (email) => {
  const emailLocal = firstNonEmptyString(email).split("@")[0];
  return emailLocal || "Friend";
};

const getUserId = (payload) => payload?.userId ?? payload?.user?.userId ?? payload?.profile?.userId ?? null;

const getDisplayName = (payload) => firstNonEmptyString(
  payload?.displayName,
  payload?.user?.displayName,
  payload?.profile?.displayName,
  payload?.name,
  payload?.user?.name,
  payload?.fullName,
  payload?.user?.fullName
);

const getFullName = (payload) => firstNonEmptyString(
  payload?.fullName,
  payload?.user?.fullName,
  payload?.profile?.fullName
);

const getPhotoDataUrl = (payload) => firstNonEmptyString(
  payload?.photoDataUrl,
  payload?.user?.photoDataUrl,
  payload?.profile?.photoDataUrl,
  payload?.avatarUrl,
  payload?.user?.avatarUrl,
  payload?.profile?.avatarUrl
);

const getEmail = (payload) => firstNonEmptyString(
  payload?.email,
  payload?.user?.email,
  payload?.profile?.email
);

const getLocale = (payload) => firstNonEmptyString(
  payload?.locale,
  payload?.user?.locale,
  payload?.profile?.locale
);

const normalizeCoachSearchValue = (value) => firstNonEmptyString(value)
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase();

const isAnxietyCoach = (coach) => {
  const searchableText = [
    coach?.name,
    coach?.description,
    coach?.title,
    coach?.specialty,
    coach?.specialties
  ]
    .filter(Boolean)
    .join(" ");

  const normalizedText = normalizeCoachSearchValue(searchableText);
  return normalizedText.includes("anxiety") || normalizedText.includes("anxiete");
};

const readProfileCache = () => {
  try {
    const raw = localStorage.getItem(PROFILE_CACHE_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

const writeProfileCache = (cache) => {
  try {
    localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore quota/storage errors; cache is only a fallback.
  }
};

const removeCachedProfile = (userId, email) => {
  const cache = readProfileCache();
  const keys = buildCacheKeys(userId, email);
  let changed = false;

  for (const key of keys) {
    if (key in cache) {
      delete cache[key];
      changed = true;
    }
  }

  if (changed) {
    writeProfileCache(cache);
  }
};

const buildCacheKeys = (userId, email) => {
  const keys = [];
  if (userId !== null && userId !== void 0) {
    keys.push(`id:${userId}`);
  }
  if (typeof email === "string" && email.trim()) {
    keys.push(`email:${email.trim().toLowerCase()}`);
  }
  return keys;
};

const getCachedProfile = (userId, email) => {
  const cache = readProfileCache();
  const keys = buildCacheKeys(userId, email);
  let profile = {};

  for (const key of keys) {
    if (cache[key] && typeof cache[key] === "object") {
      profile = { ...profile, ...cache[key] };
    }
  }

  return profile;
};

const upsertCachedProfile = ({ userId, email, displayName, fullName, photoDataUrl, locale }) => {
  const cache = readProfileCache();
  const keys = buildCacheKeys(userId, email);

  if (keys.length === 0) {
    return;
  }

  const nextProfile = {
    ...(typeof displayName === "string" && displayName.trim() ? { displayName: displayName.trim() } : {}),
    ...(typeof fullName === "string" && fullName.trim() ? { fullName: fullName.trim() } : {}),
    ...(typeof photoDataUrl === "string" ? { photoDataUrl: photoDataUrl.trim() } : {}),
    ...(typeof email === "string" && email.trim() ? { email: email.trim() } : {}),
    ...(typeof locale === "string" && locale.trim() ? { locale: locale.trim() } : {})
  };

  for (const key of keys) {
    cache[key] = {
      ...(cache[key] ?? {}),
      ...nextProfile
    };
  }

  writeProfileCache(cache);
};

function App() {
  const [currentScreen, setCurrentScreen] = useState("welcome");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userName, setUserName] = useState("");
  const [fullName, setFullName] = useState("");
  const [profilePhoto, setProfilePhoto] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userId, setUserId] = useState(null);
  const [selectedCoach, setSelectedCoach] = useState(null);
  const [locale, setLocale] = useState("en-US");
  const [authMode, setAuthMode] = useState("signup");
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState("");
  const [isStartingQuizCoach, setIsStartingQuizCoach] = useState(false);

  const clearAuthQuery = () => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("screen") || params.has("token") || params.has("email")) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const screen = params.get("screen");
    const token = params.get("token");

    if (screen === "reset-password" && token) {
      setAuthMode("login");
      setCurrentScreen("resetPassword");
    }
  }, []);

  const navigate = (screen) => {
    if (screen !== "resetPassword" && screen !== "emailVerification") {
      clearAuthQuery();
    }

    if (screen === "login") {
      setAuthMode("login");
      setCurrentScreen("signup");
      return;
    }

    if (screen === "signup") {
      setAuthMode("signup");
    }

    setCurrentScreen(screen);
  };

  const handleVerificationRequired = async ({ email, locale: nextLocale }) => {
    setPendingVerificationEmail(email ?? "");
    if (nextLocale) {
      setLocale(nextLocale);
    }
    setCurrentScreen("emailVerification");
  };

  const handleSignIn = async ({ authResponse, email, locale: nextLocale, fallbackDisplayName }) => {
    const authenticatedUserId = getUserId(authResponse);

    if (!authenticatedUserId) {
      return;
    }

    if (typeof authResponse?.token === "string" && authResponse.token.trim()) {
      setAuthToken(authResponse.token);
    }

    const responseEmail = getEmail(authResponse) || "";
    const fallbackEmail = email || "";
    const cachedProfile = getCachedProfile(authenticatedUserId, responseEmail || fallbackEmail);
    const resolvedEmail = responseEmail || fallbackEmail || firstNonEmptyString(cachedProfile.email);
    const resolvedFullName =
      getFullName(authResponse) ||
      firstNonEmptyString(cachedProfile.fullName);
    const resolvedPhotoDataUrl =
      getPhotoDataUrl(authResponse) ||
      firstNonEmptyString(cachedProfile.photoDataUrl);
    const resolvedDisplayName =
      getDisplayName(authResponse) ||
      firstNonEmptyString(cachedProfile.displayName) ||
      firstNonEmptyString(fallbackDisplayName) ||
      fallbackDisplayNameFromEmail(resolvedEmail);
    const resolvedLocale = nextLocale || getLocale(authResponse) || firstNonEmptyString(cachedProfile.locale);

    clearAuthQuery();
    setIsAuthenticated(true);
    setUserName(resolvedDisplayName);
    setFullName(resolvedFullName);
    setProfilePhoto(resolvedPhotoDataUrl);
    setUserEmail(resolvedEmail);
    setUserId(authenticatedUserId);

    if (resolvedLocale) {
      setLocale(resolvedLocale);
    }

    if (resolvedDisplayName) {
      const emailBasedFallback = fallbackDisplayNameFromEmail(resolvedEmail);
      const shouldPersistCache = resolvedDisplayName !== emailBasedFallback || Boolean(firstNonEmptyString(fallbackDisplayName));
      if (shouldPersistCache) {
        upsertCachedProfile({
          userId: authenticatedUserId,
          email: resolvedEmail,
          displayName: resolvedDisplayName,
          fullName: resolvedFullName,
          photoDataUrl: resolvedPhotoDataUrl,
          locale: resolvedLocale
        });
      }
    }

    navigate("home");
  };

  const handleSignOut = () => {
    clearAuthToken();
    setIsAuthenticated(false);
    setUserName("");
    setFullName("");
    setProfilePhoto("");
    setUserEmail("");
    setUserId(null);
    setSelectedCoach(null);
    setPendingVerificationEmail("");
    navigate("welcome");
  };

  const handleDeleteAccount = async () => {
    if (!userId) {
      return {
        ok: false,
        error: "Unable to delete account. Please sign in again."
      };
    }

    try {
      await api.deleteAccount({
        userId
      });
      removeCachedProfile(userId, userEmail);
      handleSignOut();
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : "Unable to delete account."
      };
    }
  };

  const handleCoachSelect = (coach) => {
    setSelectedCoach(coach);
    navigate("chat");
  };

  const handleQuizComplete = async () => {
    if (!userId) {
      navigate("coachSelection");
      return;
    }

    if (isAnxietyCoach(selectedCoach)) {
      navigate("chat");
      return;
    }

    setIsStartingQuizCoach(true);

    try {
      const response = await api.listCoaches();
      const availableCoaches = Array.isArray(response?.coaches) ? response.coaches : [];
      const anxietyCoach = availableCoaches.find(isAnxietyCoach) ?? (availableCoaches.length === 1 ? availableCoaches[0] : null);

      if (!anxietyCoach) {
        toast.error(locale === "fr" ? "Coach anxiete introuvable. Choisissez un coach pour continuer." : "Anxiety coach not found. Please choose a coach to continue.");
        navigate("coachSelection");
        return;
      }

      await api.startChatSession({
        userId,
        coachId: anxietyCoach.coachId
      });

      setSelectedCoach(anxietyCoach);
      navigate("chat");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : locale === "fr" ? "Impossible d'ouvrir le coach anxiete." : "Unable to open the Anxiety Coach.");
      navigate("coachSelection");
    } finally {
      setIsStartingQuizCoach(false);
    }
  };

  const handleProfileSave = async ({ displayName, fullName, photoDataUrl, locale: nextLocale }) => {
    if (!userId) {
      return {
        ok: false,
        error: "Unable to save profile. Please sign in again."
      };
    }

    const payload = {
      displayName,
      email: userEmail,
      ...(typeof fullName === "string" && fullName.trim().length > 0 ? { fullName: fullName.trim() } : {})
    };

    try {
      const savedProfile = await api.updateProfile(userId, payload);

      const savedDisplayName = getDisplayName(savedProfile) || displayName;
      const savedFullName = getFullName(savedProfile) || firstNonEmptyString(fullName);
      const savedPhotoFromResponse = getPhotoDataUrl(savedProfile);
      const savedPhotoDataUrl = typeof savedPhotoFromResponse === "string" ? savedPhotoFromResponse : typeof photoDataUrl === "string" ? photoDataUrl.trim() : "";
      const savedEmail = getEmail(savedProfile) || userEmail;
      const savedLocale = getLocale(savedProfile) || nextLocale;

      setUserName(savedDisplayName);
      setFullName(savedFullName);
      setProfilePhoto(savedPhotoDataUrl);
      setUserEmail(savedEmail);

      if (savedLocale) {
        setLocale(savedLocale);
      }

      upsertCachedProfile({
        userId,
        email: savedEmail,
        displayName: savedDisplayName,
        fullName: savedFullName,
        photoDataUrl: savedPhotoDataUrl,
        locale: savedLocale
      });

      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : "Unable to save profile."
      };
    }
  };

  return (
    <>
      <Toaster />
      <div className="min-h-screen bg-[#F5F5F5] flex items-start justify-center p-4 sm:py-6">
        <div className="w-full max-w-[430px] min-h-screen bg-[#FFFFFF] sm:min-h-0 sm:overflow-hidden sm:rounded-[28px] sm:shadow-[0_24px_60px_rgba(15,23,42,0.12)]">
          {!isAuthenticated && currentScreen !== "welcome" && currentScreen !== "signup" && currentScreen !== "resetPassword" && currentScreen !== "emailVerification" && (
            <WelcomeScreen onNavigate={navigate} locale={locale} />
          )}
          {currentScreen === "welcome" && <WelcomeScreen onNavigate={navigate} locale={locale} />}
          {currentScreen === "signup" && (
            <SignUpScreen
              onSignUp={handleSignIn}
              onRegisterNeedsVerification={handleVerificationRequired}
              onNavigate={navigate}
              locale={locale}
              initialMode={authMode}
            />
          )}
          {currentScreen === "emailVerification" && (
            <EmailVerificationScreen
              email={pendingVerificationEmail}
              locale={locale}
              onNavigate={navigate}
              onVerified={handleSignIn}
            />
          )}
          {currentScreen === "resetPassword" && (
            <ResetPasswordScreen onNavigate={navigate} onSignIn={handleSignIn} locale={locale} />
          )}
          {currentScreen === "home" && (
            <HomeScreen
              userName={userName}
              profilePhoto={profilePhoto}
              locale={locale}
              onNavigate={navigate}
              onSignOut={handleSignOut}
            />
          )}
          {currentScreen === "coachSelection" && userId && (
            <CoachSelectionScreen onSelectCoach={handleCoachSelect} onNavigate={navigate} locale={locale} userId={userId} />
          )}
          {currentScreen === "chat" && selectedCoach && userId && (
            <ChatInterface
              selectedCoach={selectedCoach}
              userId={userId}
              locale={locale}
              onChangeCoach={() => navigate("coachSelection")}
              onNavigate={navigate}
            />
          )}
          {currentScreen === "quiz" && (
            <AnxietyQuiz
              onComplete={handleQuizComplete}
              onNavigate={navigate}
              locale={locale}
              isCompleting={isStartingQuizCoach}
            />
          )}
          {currentScreen === "history" && userId && (
            <ConversationHistory
              onNavigate={navigate}
              locale={locale}
              userId={userId}
              onOpenConversation={handleCoachSelect}
            />
          )}
          {currentScreen === "editProfile" && (
            <EditProfile
              userName={userName}
              fullName={fullName}
              photoDataUrl={profilePhoto}
              email={userEmail}
              locale={locale}
              onNavigate={navigate}
              onSaveProfile={handleProfileSave}
            />
          )}
          {currentScreen === "privacy" && (
            <PrivacyControls onNavigate={navigate} locale={locale} onDeleteAccount={handleDeleteAccount} />
          )}
        </div>
      </div>
    </>
  );
}

export default App;
