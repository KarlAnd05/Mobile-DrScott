import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, User, Mail, Lock, Globe, Save } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { api } from "../lib/api";
import { toast } from "sonner";
function EditProfile({ userName, fullName: initialFullName, photoDataUrl: initialPhotoDataUrl, email: userEmail, locale: initialLocale, onNavigate, onSaveProfile }) {
  const fileInputRef = useRef(null);
  const photoMenuRef = useRef(null);
  const longPressTimeoutRef = useRef(null);
  const [fullName, setFullName] = useState(initialFullName ?? "");
  const [photoDataUrl, setPhotoDataUrl] = useState(initialPhotoDataUrl ?? "");
  const [displayName, setDisplayName] = useState(userName);
  const [email, setEmail] = useState(userEmail ?? "");
  const [locale, setLocale] = useState(initialLocale ?? "en-US");
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [isPhotoMenuOpen, setIsPhotoMenuOpen] = useState(false);
  const isFrench = locale === "fr";

  useEffect(() => {
    setFullName(initialFullName ?? "");
  }, [initialFullName]);

  useEffect(() => {
    setPhotoDataUrl(initialPhotoDataUrl ?? "");
  }, [initialPhotoDataUrl]);

  useEffect(() => {
    setDisplayName(userName ?? "");
  }, [userName]);

  useEffect(() => {
    setEmail(userEmail ?? "");
  }, [userEmail]);

  useEffect(() => {
    setLocale(initialLocale ?? "en-US");
  }, [initialLocale]);

  useEffect(() => {
    if (!isPhotoMenuOpen) {
      return;
    }

    const handlePointerDown = (event) => {
      if (!photoMenuRef.current?.contains(event.target)) {
        setIsPhotoMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isPhotoMenuOpen]);

  useEffect(() => () => {
    if (longPressTimeoutRef.current) {
      window.clearTimeout(longPressTimeoutRef.current);
    }
  }, []);

  const handleSave = async () => {
    const nextDisplayName = displayName.trim();
    if (!nextDisplayName) {
      toast.error(isFrench ? "Le nom affiche ne peut pas etre vide." : "Display name cannot be empty.");
      return;
    }

    const result = await onSaveProfile?.({
      displayName: nextDisplayName,
      fullName: fullName.trim(),
      photoDataUrl,
      locale
    });

    if (result?.ok === false) {
      toast.error(result.error || (isFrench ? "Impossible de mettre a jour le profil." : "Unable to update profile."));
      return;
    }

    toast(isFrench ? "Profil mis a jour" : "Profile updated successfully", {
      description: isFrench ? "Vos modifications ont ete enregistrees." : "Your changes have been saved.",
      duration: 3e3
    });
  };

  const handleChangePassword = async () => {
    if (!email.trim()) {
      toast.error(isFrench ? "Entrez d'abord votre email." : "Please enter your email first.");
      return;
    }

    setIsSendingReset(true);

    try {
      await api.requestPasswordReset({ email: email.trim() });
      toast.success(
        isFrench
          ? "Si ce compte existe, un lien de reinitialisation a ete envoye."
          : "If this account exists, a reset link has been sent."
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : isFrench ? "Impossible d'envoyer le lien." : "Unable to send reset link.");
    } finally {
      setIsSendingReset(false);
    }
  };

  const handleSelectPhotoClick = () => {
    setIsPhotoMenuOpen(false);
    fileInputRef.current?.click();
  };

  const handlePhotoChange = (event) => {
    const [file] = event.target.files ?? [];
    event.target.value = "";

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      toast.error(isFrench ? "Choisissez une image valide." : "Please choose a valid image file.");
      return;
    }

    const maxFileSize = 1024 * 1024;
    if (file.size > maxFileSize) {
      toast.error(isFrench ? "L'image doit faire moins de 1 Mo." : "Image must be smaller than 1 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) {
        toast.error(isFrench ? "Impossible de charger l'image." : "Unable to load the selected image.");
        return;
      }

      setPhotoDataUrl(result);
      setIsPhotoMenuOpen(false);
      toast.success(isFrench ? "Photo selectionnee. Enregistrez pour confirmer." : "Photo selected. Save changes to confirm.");
    };
    reader.onerror = () => {
      toast.error(isFrench ? "Impossible de charger l'image." : "Unable to load the selected image.");
    };
    reader.readAsDataURL(file);
  };

  const handleDeletePhoto = () => {
    setPhotoDataUrl("");
    setIsPhotoMenuOpen(false);
    toast.success(isFrench ? "Photo supprimee. Enregistrez pour confirmer." : "Photo removed. Save changes to confirm.");
  };

  const clearLongPressTimer = () => {
    if (longPressTimeoutRef.current) {
      window.clearTimeout(longPressTimeoutRef.current);
      longPressTimeoutRef.current = null;
    }
  };

  const handlePhotoPressStart = () => {
    if (!photoDataUrl) {
      return;
    }

    clearLongPressTimer();
    longPressTimeoutRef.current = window.setTimeout(() => {
      setIsPhotoMenuOpen(true);
      longPressTimeoutRef.current = null;
    }, 550);
  };

  const handlePhotoPressEnd = () => {
    clearLongPressTimer();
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
      jsx("h1", { className: "text-[22px]", children: isFrench ? "Modifier le profil" : "Edit Profile" })
    ] }),
    jsxs("div", { className: "px-6 py-8", children: [
      jsxs("div", { ref: photoMenuRef, className: "flex flex-col items-center mb-8", children: [
        jsx(
          "button",
          {
            type: "button",
            onPointerDown: handlePhotoPressStart,
            onPointerUp: handlePhotoPressEnd,
            onPointerLeave: handlePhotoPressEnd,
            onPointerCancel: handlePhotoPressEnd,
            onContextMenu: (event) => {
              if (!photoDataUrl) {
                return;
              }

              event.preventDefault();
              clearLongPressTimer();
              setIsPhotoMenuOpen(true);
            },
            className: "w-24 h-24 bg-[#0096C7]/10 rounded-full flex items-center justify-center mb-3 overflow-hidden",
            children: photoDataUrl
              ? jsx("img", { src: photoDataUrl, alt: isFrench ? "Photo de profil" : "Profile photo", className: "w-full h-full object-cover" })
              : jsx(User, { className: "w-12 h-12 text-[#0096C7]" })
          }
        ),
        jsx("input", { ref: fileInputRef, type: "file", accept: "image/*", hidden: true, "aria-hidden": "true", style: { display: "none" }, onChange: handlePhotoChange }),
        jsxs("div", { className: "relative flex flex-col items-center", children: [
          jsx("button", { type: "button", onClick: handleSelectPhotoClick, className: "text-[#0096C7] text-[14px] hover:underline", children: isFrench ? "Changer la photo" : "Change Photo" }),
          isPhotoMenuOpen && photoDataUrl && jsx("div", { className: "absolute top-full mt-3 w-44 rounded-[14px] border border-[#D9D9D9] bg-white shadow-lg py-2 z-10", children: jsx("button", { type: "button", onClick: handleDeletePhoto, className: "w-full px-4 py-2 text-left text-[14px] text-[#D64545] hover:bg-[#FFF5F5]", children: isFrench ? "Supprimer la photo" : "Delete Photo" }) })
        ] }),
      ] }),
      jsxs("div", { className: "space-y-5", children: [
        jsxs("div", { children: [
          jsx(Label, { className: "text-[#767676] text-[14px] mb-2 block", children: isFrench ? "Nom complet" : "Full Name" }),
          jsxs("div", { className: "relative", children: [
            jsx(User, { className: "absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#767676]" }),
            jsx(
              Input,
              {
                type: "text",
                value: fullName,
                onChange: (e) => setFullName(e.target.value),
                placeholder: isFrench ? "Entrez votre nom complet" : "Enter your full name",
                className: "pl-12 h-[52px] rounded-[12px] border-[#D9D9D9] text-[15px] focus:border-[#0096C7] focus:ring-[#0096C7]"
              }
            )
          ] })
        ] }),
        jsxs("div", { children: [
          jsx(Label, { className: "text-[#767676] text-[14px] mb-2 block", children: isFrench ? "Nom affiche" : "Display Name" }),
          jsxs("div", { className: "relative", children: [
            jsx(User, { className: "absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#767676]" }),
            jsx(
              Input,
              {
                type: "text",
                value: displayName,
                onChange: (e) => setDisplayName(e.target.value),
                placeholder: isFrench ? "Comment devons-nous vous appeler ?" : "How should we address you?",
                className: "pl-12 h-[52px] rounded-[12px] border-[#D9D9D9] text-[15px] focus:border-[#0096C7] focus:ring-[#0096C7]"
              }
            )
          ] })
        ] }),
        jsxs("div", { children: [
          jsx(Label, { className: "text-[#767676] text-[14px] mb-2 block", children: isFrench ? "Adresse email" : "Email Address" }),
          jsxs("div", { className: "relative", children: [
            jsx(Mail, { className: "absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#767676]" }),
            jsx(Lock, { className: "absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#767676]" }),
            jsx(
              Input,
              {
                type: "email",
                value: email,
                disabled: true,
                className: "pl-12 pr-12 h-[52px] rounded-[12px] border-[#D9D9D9] text-[15px] bg-[#F2F2F2] text-[#767676] cursor-not-allowed"
              }
            )
          ] }),
          jsxs("p", { className: "text-[#767676] text-[12px] mt-2 flex items-center gap-1", children: [
            jsx(Lock, { className: "w-3 h-3" }),
            isFrench ? "L'email ne peut pas etre modifie" : "Email cannot be changed"
          ] })
        ] }),
        jsxs("div", { className: "border-t border-[#D9D9D9] pt-6", children: [
          jsx("h3", { className: "text-[#0096C7] text-[16px] mb-4", children: isFrench ? "Preferences" : "Preferences" }),
          jsxs("div", { className: "space-y-5", children: [
            jsxs("div", { children: [
              jsxs(Label, { className: "text-[#767676] text-[14px] mb-2 block flex items-center gap-2", children: [
                jsx(Globe, { className: "w-4 h-4" }),
                isFrench ? "Langue / Parametres regionaux" : "Language / Locale"
              ] }),
              jsxs(Select, { value: locale, onValueChange: setLocale, children: [
                jsx(SelectTrigger, { className: "h-[52px] rounded-[12px] border-[#D9D9D9] text-[15px]", children: jsx(SelectValue, {}) }),
              jsxs(SelectContent, { children: [
                jsx(SelectItem, { value: "en-US", children: "English (US)" }),
                jsx(SelectItem, { value: "fr", children: "Fran\xE7ais" }),
              ] })
              ] })
            ] }),
          ] })
        ] }),
        jsx("div", { className: "border-t border-[#D9D9D9] pt-6", children: jsxs("button", { type: "button", onClick: handleChangePassword, disabled: isSendingReset, className: "text-[#0096C7] text-[15px] hover:underline flex items-center gap-2 disabled:opacity-60 disabled:no-underline", children: [
          jsx(Lock, { className: "w-4 h-4" }),
          isSendingReset
            ? isFrench ? "Envoi..." : "Sending..."
            : isFrench ? "Changer le mot de passe" : "Change Password"
        ] }) }),
        jsxs(
          Button,
          {
            onClick: handleSave,
            className: "w-full bg-[#0096C7] hover:bg-[#0096C7]/90 text-white rounded-[12px] h-[52px] text-[16px] shadow-sm mt-8 flex items-center justify-center gap-2",
            children: [
              jsx(Save, { className: "w-5 h-5" }),
              isFrench ? "Enregistrer" : "Save Changes"
            ]
          }
        )
      ] })
    ] })
  ] });
}
export {
  EditProfile
};

