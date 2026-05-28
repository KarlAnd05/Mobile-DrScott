import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, Send } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { api } from '../lib/api';
import { toast } from 'sonner';

export function ChatInterface({ selectedCoach, userId, onChangeCoach, onNavigate }) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef(null);

  const coachId = selectedCoach?.coachId;
  const conversationId = selectedCoach?.conversationId;
  const coachName = selectedCoach?.name ?? 'Coach';
  const thinkingLabel = `${coachName} is thinking...`;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const mapBackendMessages = (backendMessages) => {
    return backendMessages.map((m) => ({
      id: String(m.messageId),
      text: m.content,
      sender: m.senderTypeId === 1 ? 'user' : 'coach',
      timestamp: new Date(m.createdAt),
    }));
  };

  const loadChat = async () => {
    if (!userId || !coachId) return;
    setIsLoading(true);
    try {
      const res = await api.loadChat(userId, coachId, conversationId);
      setMessages(mapBackendMessages(res.messages ?? []));
    } catch (e) {
      console.error('loadChat failed', e);
      setMessages([]);
    } finally {
      setIsLoading(false);
      setTimeout(scrollToBottom, 0);
    }
  };

  useEffect(() => {
    loadChat();
  }, [userId, coachId, conversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    const text = inputValue.trim();
    if (!text || !userId || !coachId) return;

    const tempId = `temp-${Date.now()}`;
    const thinkingId = `thinking-${Date.now()}`;
    const optimistic = {
      id: tempId,
      text,
      sender: 'user',
      timestamp: new Date(),
    };
    const optimisticCoach = {
      id: thinkingId,
      text: thinkingLabel,
      sender: 'coach',
      timestamp: new Date(),
      isPending: true,
    };
    setMessages((prev) => [...prev, optimistic, optimisticCoach]);
    setInputValue('');
    setIsSending(true);

    try {
      await api.sendMessage({
        conversationId,
        userId,
        coachId,
        senderTypeId: 1,
        content: text,
      });
      await loadChat();
    } catch (e) {
      console.error('sendMessage failed', e);
      toast.error(e instanceof Error ? e.message : 'Unable to send message.');
      setMessages((prev) => prev.filter((m) => m.id !== tempId && m.id !== thinkingId));
      setInputValue(text);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="min-h-screen sm:min-h-0 bg-[#FFFFFF] flex flex-col">
      <div className="bg-[#0E4D92] text-white px-6 py-4 flex items-center gap-4 rounded-b-[24px] shrink-0">
        <button
          onClick={() => onNavigate('home')}
          className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <div className="flex-1">
          <p className="text-white/80 text-[13px]">Chatting with</p>
          <div className="flex items-center gap-2">
            <h1 className="text-[18px]">{coachName}</h1>
            <button
              onClick={onChangeCoach}
              className="text-white/80 text-[13px] hover:text-white underline"
            >
              (change)
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
        {isLoading && <p className="text-[#767676]">Loading chat...</p>}

        {!isLoading && messages.length === 0 && (
          <p className="text-[#767676]">
            No messages yet. Say hi.
          </p>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[75%] rounded-[16px] px-5 py-3 ${
                message.sender === 'user'
                  ? 'bg-[#F2F2F2] text-[#767676]'
                  : message.isPending
                    ? 'bg-[#0E4D92]/85 text-white animate-pulse'
                    : 'bg-[#0E4D92] text-white'
              }`}
            >
              <p className="text-[15px] leading-relaxed whitespace-pre-line">{message.text}</p>
              <p
                className={`text-[11px] mt-2 ${
                  message.sender === 'user' ? 'text-[#767676]/70' : 'text-white/70'
                }`}
              >
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      <div className="shrink-0 border-t border-[#D9D9D9] bg-white px-6 py-4 shadow-[0_-2px_8px_rgba(0,0,0,0.05)]">
        <div className="flex items-end gap-3">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isSending}
            placeholder="Type your message..."
            className="flex-1 rounded-[12px] border-[#D9D9D9] text-[15px] min-h-[48px] resize-none focus:border-[#0E4D92] focus:ring-[#0E4D92]"
          />
          <Button
            onClick={handleSend}
            disabled={!inputValue.trim() || isSending}
            className="bg-[#0E4D92] hover:bg-[#0E4D92]/90 text-white rounded-[12px] h-[48px] w-[48px] p-0 shrink-0 disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

