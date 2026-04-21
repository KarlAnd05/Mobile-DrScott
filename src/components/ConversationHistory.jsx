import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, Search, MessageCircle, Calendar, Pencil, Trash2 } from "lucide-react";
import { Input } from "./ui/input";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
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
import { api } from "../lib/api";
import { toast } from "sonner";

const getConversationId = (conversation) => conversation?.conversationId ?? conversation?.id ?? null;

const getCoachName = (conversation, coachNames) => coachNames[conversation?.coachId] ?? `Coach #${conversation?.coachId ?? "?"}`;

const getConversationTitle = (conversation, coachNames) => {
  const possibleTitle = conversation?.title ?? conversation?.conversationTitle ?? conversation?.name;
  return typeof possibleTitle === "string" && possibleTitle.trim()
    ? possibleTitle.trim()
    : getCoachName(conversation, coachNames);
};

function ConversationHistory({ onNavigate, userId, onOpenConversation, locale }) {
  const isFrench = locale === "fr";
  const [searchQuery, setSearchQuery] = useState("");
  const [conversations, setConversations] = useState([]);
  const [coachNames, setCoachNames] = useState({});
  const [editingConversation, setEditingConversation] = useState(null);
  const [editedTitle, setEditedTitle] = useState("");
  const [isSavingTitle, setIsSavingTitle] = useState(false);
  const [deletingConversation, setDeletingConversation] = useState(null);
  const [isDeletingConversation, setIsDeletingConversation] = useState(false);

  const loadData = async () => {
    try {
      const [history, coaches] = await Promise.all([api.history(userId), api.listCoaches()]);
      setConversations(Array.isArray(history?.conversations) ? history.conversations : []);
      setCoachNames(Object.fromEntries((coaches?.coaches ?? []).map((coach) => [coach.coachId, coach.name])));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : isFrench ? "Impossible de charger l'historique des conversations." : "Unable to load conversation history.");
    }
  };

  useEffect(() => {
    loadData();
  }, [userId]);

  const filtered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return conversations;

    return conversations.filter((conversation) => {
      const coachName = getCoachName(conversation, coachNames).toLowerCase();
      const title = getConversationTitle(conversation, coachNames).toLowerCase();
      return coachName.includes(query) || title.includes(query);
    });
  }, [coachNames, conversations, searchQuery]);

  const handleOpenConversation = (conversation) => {
    onOpenConversation?.({
      coachId: conversation.coachId,
      conversationId: getConversationId(conversation),
      title: getConversationTitle(conversation, coachNames),
      name: getCoachName(conversation, coachNames)
    });
  };

  const handleStartRename = (event, conversation) => {
    event.stopPropagation();
    setEditingConversation(conversation);
    setEditedTitle(getConversationTitle(conversation, coachNames));
  };

  const handleRenameConversation = async () => {
    const conversationId = getConversationId(editingConversation);
    const nextTitle = editedTitle.trim();

    if (!editingConversation || !conversationId) {
      toast.error(isFrench ? "Conversation introuvable." : "Conversation not found.");
      return;
    }

    if (!nextTitle) {
      toast.error(isFrench ? "Entrez un titre de conversation." : "Please enter a conversation title.");
      return;
    }

    setIsSavingTitle(true);
    try {
      await api.renameConversation({
        userId,
        coachId: editingConversation.coachId,
        conversationId,
        title: nextTitle
      });

      setConversations((prev) => prev.map((conversation) => (
        getConversationId(conversation) === conversationId
          ? { ...conversation, title: nextTitle }
          : conversation
      )));

      setEditingConversation(null);
      setEditedTitle("");
      toast.success(isFrench ? "Titre de conversation mis a jour." : "Conversation title updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : isFrench ? "Impossible de modifier le titre." : "Unable to rename the conversation.");
    } finally {
      setIsSavingTitle(false);
    }
  };

  const handleStartDelete = (event, conversation) => {
    event.stopPropagation();
    setDeletingConversation(conversation);
  };

  const handleDeleteConversation = async () => {
    const conversationId = getConversationId(deletingConversation);

    if (!deletingConversation || !conversationId) {
      toast.error(isFrench ? "Conversation introuvable." : "Conversation not found.");
      return;
    }

    setIsDeletingConversation(true);
    try {
      await api.deleteConversation({
        userId,
        coachId: deletingConversation.coachId,
        conversationId
      });

      setConversations((prev) => prev.filter((conversation) => getConversationId(conversation) !== conversationId));
      setDeletingConversation(null);
      toast.success(isFrench ? "Conversation supprimee." : "Conversation deleted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : isFrench ? "Impossible de supprimer la conversation." : "Unable to delete the conversation.");
    } finally {
      setIsDeletingConversation(false);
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
      jsx("h1", { className: "text-[22px]", children: isFrench ? "Historique des conversations" : "Conversation History" })
    ] }),
    jsxs("div", { className: "px-6 py-6", children: [
      jsxs("div", { className: "relative mb-6", children: [
        jsx(Search, { className: "absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#767676]" }),
        jsx(
          Input,
          {
            type: "text",
            value: searchQuery,
            onChange: (event) => setSearchQuery(event.target.value),
            placeholder: isFrench ? "Rechercher par titre ou coach..." : "Search by title or coach...",
            className: "pl-12 h-[48px] rounded-[12px] border-[#D9D9D9] bg-[#F2F2F2] text-[15px]"
          }
        )
      ] }),
      filtered.length === 0 ? jsxs("div", { className: "text-center py-12", children: [
        jsx(MessageCircle, { className: "w-10 h-10 text-[#767676] mx-auto mb-4" }),
        jsx("h3", { className: "text-[#0096C7] text-[18px] mb-2", children: isFrench ? "Aucune conversation trouvee" : "No Conversations Found" }),
        jsx("p", { className: "text-[#767676] text-[14px]", children: searchQuery ? isFrench ? "Essayez d'ajuster votre recherche" : "Try adjusting your search" : isFrench ? "Demarrez une conversation pour voir votre historique" : "Start a conversation to see your history" })
      ] }) : jsx("div", { className: "space-y-3", children: filtered.map((conversation) => {
        const conversationId = getConversationId(conversation);
        const coachName = getCoachName(conversation, coachNames);
        const title = getConversationTitle(conversation, coachNames);
        const showCoachName = title.toLowerCase() !== coachName.toLowerCase();
        const lastMessageDate = conversation?.lastMessageAt
          ? new Date(conversation.lastMessageAt).toLocaleDateString()
          : isFrench ? "Date indisponible" : "Date unavailable";

        return jsx(
          Card,
          {
            className: "p-5 bg-white border border-[#D9D9D9] rounded-[16px] shadow-sm cursor-pointer hover:shadow-md transition-shadow",
            onClick: () => handleOpenConversation(conversation),
            children: jsxs("div", { className: "flex items-start gap-4", children: [
              jsx("div", { className: "w-12 h-12 bg-[#0096C7]/10 rounded-full flex items-center justify-center shrink-0", children: jsx(MessageCircle, { className: "w-6 h-6 text-[#0096C7]" }) }),
              jsxs("div", { className: "flex-1 min-w-0", children: [
                jsxs("div", { className: "flex items-start justify-between gap-3", children: [
                  jsxs("div", { className: "flex-1 min-w-0", children: [
                    jsx("h3", { className: "text-[#0096C7] text-[16px] mb-1 truncate", children: title }),
                    showCoachName && jsx("p", { className: "text-[#767676] text-[13px] mb-2 truncate", children: coachName }),
                    jsxs("div", { className: "flex items-center gap-4 text-[#767676] text-[12px]", children: [
                      jsxs("div", { className: "flex items-center gap-1", children: [
                        jsx(Calendar, { className: "w-4 h-4" }),
                        jsx("span", { children: lastMessageDate })
                      ] }),
                      jsx("span", { children: "\u2022" }),
                      jsxs("span", { children: [
                        conversation?.messageCount ?? 0,
                        isFrench ? " messages" : " messages"
                      ] })
                    ] })
                  ] }),
                  jsxs("div", { className: "flex items-center gap-3 shrink-0", children: [
                    jsx(
                      "button",
                      {
                        type: "button",
                        onClick: (event) => handleStartRename(event, conversation),
                        className: "p-0 bg-transparent border-0 text-[#767676] hover:text-[#3F3F46] flex items-center justify-center transition-colors shadow-none",
                        "aria-label": isFrench ? "Modifier le titre" : "Edit title",
                        children: jsx(Pencil, { className: "w-4 h-4" })
                      }
                    ),
                    jsx(
                      "button",
                      {
                        type: "button",
                        onClick: (event) => handleStartDelete(event, conversation),
                        className: "p-0 bg-transparent border-0 text-[#767676] hover:text-[#3F3F46] flex items-center justify-center transition-colors shadow-none",
                        "aria-label": isFrench ? "Supprimer la conversation" : "Delete conversation",
                        children: jsx(Trash2, { className: "w-4 h-4" })
                      }
                    )
                  ] })
                ] })
              ] })
            ] })
          },
          conversationId ?? `${conversation.coachId}-${conversation.lastMessageAt}`
        );
      }) })
    ] }),
    jsx(Dialog, { open: Boolean(editingConversation), onOpenChange: (open) => {
      if (!open) {
        setEditingConversation(null);
        setEditedTitle("");
      }
    }, children: jsxs(DialogContent, { className: "bg-white rounded-[16px] max-w-[360px]", children: [
      jsxs(DialogHeader, { children: [
        jsx(DialogTitle, { className: "text-[#0096C7]", children: isFrench ? "Modifier le titre" : "Edit Conversation Title" }),
        jsx(DialogDescription, { className: "text-[#767676]", children: isFrench ? "Choisissez un titre plus clair pour retrouver cette conversation." : "Choose a clearer title so this conversation is easier to find." })
      ] }),
      jsx(
        Input,
        {
          value: editedTitle,
          onChange: (event) => setEditedTitle(event.target.value),
          placeholder: isFrench ? "Titre de la conversation" : "Conversation title",
          className: "h-[48px] rounded-[12px] border-[#D9D9D9] text-[15px]"
        }
      ),
      jsxs(DialogFooter, { className: "sm:justify-end", children: [
        jsx(
          Button,
          {
            type: "button",
            variant: "outline",
            onClick: () => {
              setEditingConversation(null);
              setEditedTitle("");
            },
            className: "border-[#D9D9D9] text-[#767676] hover:bg-[#F2F2F2] rounded-[12px]",
            children: isFrench ? "Annuler" : "Cancel"
          }
        ),
        jsx(
          Button,
          {
            type: "button",
            onClick: handleRenameConversation,
            disabled: isSavingTitle,
            className: "bg-[#0096C7] hover:bg-[#0096C7]/90 text-white rounded-[12px]",
            children: isSavingTitle ? isFrench ? "Enregistrement..." : "Saving..." : isFrench ? "Enregistrer" : "Save"
          }
        )
      ] })
    ] }) }),
    jsx(AlertDialog, { open: Boolean(deletingConversation), onOpenChange: (open) => {
      if (!open) {
        setDeletingConversation(null);
      }
    }, children: jsxs(AlertDialogContent, { className: "bg-white rounded-[16px] max-w-[360px]", children: [
      jsxs(AlertDialogHeader, { children: [
        jsx(AlertDialogTitle, { className: "text-red-500", children: isFrench ? "Supprimer la conversation ?" : "Delete Conversation?" }),
        jsx(AlertDialogDescription, { className: "text-[#767676]", children: isFrench ? "Cette conversation sera retiree de votre historique. Cette action est irreversible." : "This conversation will be removed from your history. This action cannot be undone." })
      ] }),
      jsxs(AlertDialogFooter, { className: "flex-col gap-2 sm:flex-col", children: [
        jsx(
          AlertDialogAction,
          {
            onClick: handleDeleteConversation,
            className: "w-full bg-red-500 hover:bg-red-600 text-white rounded-[12px] h-[48px]",
            children: isDeletingConversation ? isFrench ? "Suppression..." : "Deleting..." : isFrench ? "Oui, supprimer" : "Yes, delete"
          }
        ),
        jsx(AlertDialogCancel, { className: "w-full border-[#D9D9D9] text-[#767676] hover:bg-[#F2F2F2] rounded-[12px] h-[48px] mt-0", children: isFrench ? "Annuler" : "Cancel" })
      ] })
    ] }) })
  ] });
}

export {
  ConversationHistory
};
