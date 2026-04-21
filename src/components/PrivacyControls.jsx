import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { ChevronLeft, Trash2, Shield, AlertTriangle, Bell, History } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Switch } from "./ui/switch";
import { Label } from "./ui/label";
import { PUSH_REMINDERS, pickRandomReminder } from "../lib/wellnessReminders";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from "./ui/alert-dialog";

const NOTIFICATION_PREF_KEY = "askdrscott.notifications_enabled";

const getNotificationsSupported = () => typeof window !== "undefined" && "Notification" in window;

const getStoredNotificationPreference = () => {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    return window.localStorage.getItem(NOTIFICATION_PREF_KEY) === "true";
  } catch {
    return false;
  }
};

const getInitialPermissionState = () => {
  if (!getNotificationsSupported()) {
    return "unsupported";
  }

  return Notification.permission;
};

function PrivacyControls({ onNavigate, onDeleteAccount, locale }) {
  const isFrench = locale === "fr";
  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => getStoredNotificationPreference());
  const [notificationPermission, setNotificationPermission] = useState(() => getInitialPermissionState());

  useEffect(() => {
    const permission = getInitialPermissionState();
    setNotificationPermission(permission);
    if (permission !== "granted") {
      setNotificationsEnabled(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    try {
      window.localStorage.setItem(NOTIFICATION_PREF_KEY, notificationsEnabled ? "true" : "false");
    } catch {
      // Ignore storage issues for demo-only preferences.
    }
  }, [notificationsEnabled]);

  const handleDeleteAccount = async () => {
    setIsDeletingAccount(true);
    const result = await onDeleteAccount();

    if (result?.ok === false) {
      toast.error(result.error || (isFrench ? "Impossible de supprimer le compte." : "Unable to delete account."));
      setIsDeletingAccount(false);
      return;
    }

    setDeleteAccountOpen(false);
  };

  const handleNotificationToggle = async (nextChecked) => {
    if (!nextChecked) {
      setNotificationsEnabled(false);
      toast(isFrench ? "Notifications desactivees" : "Notifications turned off", {
        description: isFrench ? "Vous pouvez les reactiver a tout moment." : "You can turn them back on any time.",
        duration: 2500
      });
      return;
    }

    if (!getNotificationsSupported()) {
      setNotificationsEnabled(false);
      setNotificationPermission("unsupported");
      toast.error(isFrench ? "Ce navigateur ne prend pas en charge les notifications." : "This browser does not support notifications.");
      return;
    }

    if (Notification.permission === "granted") {
      setNotificationsEnabled(true);
      setNotificationPermission("granted");
      toast.success(isFrench ? "Notifications activees" : "Notifications enabled");
      return;
    }

    const permission = await Notification.requestPermission();
    setNotificationPermission(permission);

    if (permission === "granted") {
      setNotificationsEnabled(true);
      toast.success(isFrench ? "Notifications activees" : "Notifications enabled", {
        description: isFrench ? "Vous pouvez maintenant envoyer un rappel test." : "You can now send a test reminder.",
        duration: 3000
      });
      return;
    }

    setNotificationsEnabled(false);
    toast.error(
      permission === "denied"
        ? isFrench ? "Autorisation refusee. Verifiez les parametres du navigateur." : "Permission denied. Check your browser settings."
        : isFrench ? "Autorisation non accordee." : "Notification permission was not granted."
    );
  };

  const sendTestNotification = () => {
    if (!getNotificationsSupported()) {
      toast.error(isFrench ? "Ce navigateur ne prend pas en charge les notifications." : "This browser does not support notifications.");
      return;
    }

    if (Notification.permission !== "granted") {
      toast.error(isFrench ? "Activez d'abord les notifications." : "Enable notifications first.");
      return;
    }

    const reminder = pickRandomReminder(PUSH_REMINDERS);
    const notification = new Notification(
      isFrench ? "Rappel bien-etre" : "Wellness Reminder",
      {
        body: reminder,
        tag: "askdrscott-demo-reminder"
      }
    );

    notification.onclick = () => {
      window.focus();
      notification.close();
    };

    toast(isFrench ? "Rappel test envoye" : "Test reminder sent", {
      description: reminder,
      duration: 3000
    });
  };

  const notificationStatusText = notificationPermission === "unsupported"
    ? isFrench ? "Les notifications ne sont pas disponibles dans ce navigateur." : "Notifications are not available in this browser."
    : notificationPermission === "denied"
      ? isFrench ? "Les notifications sont bloquees. Autorisez-les dans les parametres du navigateur." : "Notifications are blocked. Allow them in your browser settings."
      : notificationsEnabled && notificationPermission === "granted"
        ? isFrench ? "Les notifications sont pretes pour votre demo." : "Notifications are ready for your demo."
        : isFrench ? "Activez ce parametre pour tester un rappel sur votre appareil." : "Turn this on to test a reminder on your device.";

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
      jsx("h1", { className: "text-[22px]", children: isFrench ? "Confidentialite" : "Privacy Controls" })
    ] }),
    jsxs("div", { className: "px-6 py-8", children: [
      jsx(Card, { className: "p-5 bg-[#F2F2F2] border border-[#D9D9D9] rounded-[16px] mb-6", children: jsxs("div", { className: "flex items-start gap-3", children: [
        jsx(Shield, { className: "w-6 h-6 text-[#0096C7] shrink-0 mt-1" }),
        jsxs("div", { children: [
          jsx("h3", { className: "text-[#0096C7] text-[16px] mb-2", children: isFrench ? "Votre confidentialite compte" : "Your Privacy Matters" }),
          jsx("p", { className: "text-[#767676] text-[14px] leading-relaxed", children: isFrench ? "Nous nous engageons a proteger vos donnees. Vous gardez le controle total de vos informations." : "We're committed to protecting your data. You have full control over your information and can delete your data at any time." })
        ] })
      ] }) }),
      jsxs("div", { className: "space-y-4 mb-8", children: [
        jsx("h3", { className: "text-[#0096C7] text-[18px] mb-4", children: isFrench ? "Parametres de donnees" : "Data Settings" }),
        jsxs(Card, { className: "p-5 bg-white border border-[#D9D9D9] rounded-[16px]", children: [
          jsxs("div", { className: "flex items-start justify-between gap-4", children: [
            jsxs("div", { className: "flex-1", children: [
              jsx(Label, { className: "text-[#0096C7] text-[15px] mb-1 block", children: isFrench ? "Notifications push" : "Push Notifications" }),
              jsx("p", { className: "text-[#767676] text-[13px] leading-relaxed", children: isFrench ? "Recevez des rappels bien-etre et des invites de suivi" : "Receive wellness reminders and check-in prompts" }),
              jsx("p", { className: "text-[#5F6B7A] text-[12px] leading-relaxed mt-2", children: notificationStatusText })
            ] }),
            jsx(
              Switch,
              {
                checked: notificationsEnabled,
                onCheckedChange: handleNotificationToggle,
                className: "shrink-0"
              }
            )
          ] }),
          notificationsEnabled && notificationPermission === "granted" && jsxs("div", { className: "mt-4 pt-4 border-t border-[#E5E7EB] space-y-3", children: [
            jsxs("div", { className: "flex items-start gap-3 text-[#5F6B7A]", children: [
              jsx(Bell, { className: "w-4 h-4 mt-0.5 shrink-0 text-[#0096C7]" }),
              jsx("p", { className: "text-[13px] leading-relaxed", children: isFrench ? "Envoyez un rappel test pour verifier la notification pendant votre demo." : "Send a test reminder to verify the notification during your demo." })
            ] }),
            jsxs(
              Button,
              {
                type: "button",
                onClick: sendTestNotification,
                className: "w-full bg-[#0096C7] hover:bg-[#0077A3] text-white rounded-[12px] h-[48px] text-[15px]",
                children: [
                  jsx(Bell, { className: "w-5 h-5 mr-2" }),
                  isFrench ? "Envoyer un rappel test" : "Send Test Reminder"
                ]
              }
            )
          ] })
        ] })
      ] }),
      jsx(Card, { className: "p-5 bg-white border border-[#D9D9D9] rounded-[16px] shadow-sm mb-8 cursor-pointer hover:shadow-md transition-shadow", onClick: () => onNavigate("history"), children: jsxs("div", { className: "flex items-start gap-4", children: [
        jsx("div", { className: "w-12 h-12 bg-[#0096C7]/10 rounded-full flex items-center justify-center shrink-0", children: jsx(History, { className: "w-6 h-6 text-[#0096C7]" }) }),
        jsxs("div", { className: "flex-1", children: [
          jsx("h3", { className: "text-[17px] text-[#0096C7] mb-2", children: isFrench ? "Voir l'historique des conversations" : "View Conversation History" }),
          jsx("p", { className: "text-[#767676] text-[14px] leading-relaxed", children: isFrench ? "Consultez vos sessions passees et vos progres en un seul endroit." : "Review your past sessions and progress in one place." })
        ] })
      ] }) }),
      jsxs("div", { className: "border-t-2 border-[#D9D9D9] pt-8", children: [
        jsxs("div", { className: "flex items-center gap-2 mb-4", children: [
          jsx(AlertTriangle, { className: "w-5 h-5 text-red-500" }),
          jsx("h3", { className: "text-red-500 text-[18px]", children: isFrench ? "Zone sensible" : "Danger Zone" })
        ] }),
        jsxs(Card, { className: "p-5 bg-red-50 border border-red-200 rounded-[16px] mb-4", children: [
          jsx("p", { className: "text-[#767676] text-[14px] leading-relaxed mb-4", children: isFrench ? "La suppression du compte desactivera l'acces a l'application. Vous ne pourrez plus vous connecter avec ce compte." : "Deleting your account will remove access to the app. You will no longer be able to sign in with this account." }),
          jsxs(
            Button,
            {
              onClick: () => setDeleteAccountOpen(true),
              variant: "outline",
              className: "w-full border-red-300 text-red-600 hover:bg-red-100 rounded-[12px] h-[48px] text-[15px]",
              children: [
                jsx(Trash2, { className: "w-5 h-5 mr-2" }),
                isFrench ? "Supprimer mon compte" : "Delete My Account"
              ]
            }
          )
        ] })
      ] }),
      jsxs("div", { className: "bg-[#F2F2F2] border border-[#D9D9D9] rounded-[16px] p-5 mt-8", children: [
        jsx("h4", { className: "text-[#0096C7] text-[15px] mb-2", children: isFrench ? "Des questions sur vos donnees ?" : "Questions about your data?" }),
        jsx("p", { className: "text-[#767676] text-[13px] leading-relaxed mb-3", children: isFrench ? "En savoir plus sur la protection de vos informations et vos droits." : "Learn more about how we protect your information and your rights." }),
        jsx("button", { className: "text-[#0096C7] text-[14px] hover:underline", children: isFrench ? "Lire notre politique de confidentialite ->" : "Read our Privacy Policy ->" })
      ] })
    ] }),
    jsx(AlertDialog, { open: deleteAccountOpen, onOpenChange: (open) => {
      setDeleteAccountOpen(open);
      if (!open) {
        setIsDeletingAccount(false);
      }
    }, children: jsxs(AlertDialogContent, { className: "bg-white rounded-[16px] max-w-[340px]", children: [
      jsxs(AlertDialogHeader, { children: [
        jsx("div", { className: "flex justify-center mb-4", children: jsx("div", { className: "w-16 h-16 bg-red-100 rounded-full flex items-center justify-center", children: jsx(AlertTriangle, { className: "w-8 h-8 text-red-500" }) }) }),
        jsx(AlertDialogTitle, { className: "text-[#0096C7] text-[20px] text-center", children: isFrench ? "Supprimer le compte ?" : "Delete Account?" }),
        jsxs(AlertDialogDescription, { className: "text-[#767676] text-[14px] leading-relaxed text-center", children: [
          isFrench ? "Cela supprimera votre compte de l'application et vous ne pourrez plus vous connecter avec celui-ci. Cette action est irreversible." : "This will delete your account from the app and you will no longer be able to sign in with it. This action cannot be undone.",
          jsx("br", {}),
          jsx("br", {}),
          isFrench ? "Pour utiliser l'application de nouveau, vous devrez creer un nouveau compte." : "To use the app again, you will need to create a new account."
        ] })
      ] }),
      jsxs(AlertDialogFooter, { className: "flex-col gap-2 sm:flex-col", children: [
        jsx(
          AlertDialogAction,
          {
            onClick: handleDeleteAccount,
            className: "w-full bg-red-500 hover:bg-red-600 text-white rounded-[12px] h-[48px]",
            children: isDeletingAccount
              ? isFrench ? "Suppression..." : "Deleting..."
              : isFrench ? "Oui, supprimer mon compte" : "Yes, Delete My Account"
          }
        ),
        jsx(AlertDialogCancel, { className: "w-full border-[#D9D9D9] text-[#767676] hover:bg-[#F2F2F2] rounded-[12px] h-[48px] mt-0", children: isFrench ? "Annuler" : "Cancel" })
      ] })
    ] }) })
  ] });
}
export {
  PrivacyControls
};
