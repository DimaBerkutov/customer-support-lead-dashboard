"use client";

import * as React from 'react';
import { Send, MessageSquare, AlertTriangle } from 'lucide-react';

import { useTicketStore } from '@/store/useTicketStore';

import { Button, Input } from '@/components/ui';

import { UI, TICKET_STATUSES } from '@/constants/uiStrings';

import type { TicketStatus } from '@/types';

const MAX_MESSAGE_LENGTH = 2000;

const statusControl: Record<TicketStatus, { active: string; idle: string }> = {
  New: { active: 'bg-rose-500/20 text-rose-300 border-rose-500/40', idle: 'text-white/40 hover:text-rose-300' },
  'In Progress': { active: 'bg-amber-500/20 text-amber-300 border-amber-500/40', idle: 'text-white/40 hover:text-amber-300' },
  Resolved: { active: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40', idle: 'text-white/40 hover:text-emerald-300' },
};

function MessageSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex justify-start">
        <div className="h-12 w-2/3 rounded-2xl rounded-bl-none bg-white/5 animate-pulse" />
      </div>
      <div className="flex justify-end">
        <div className="h-12 w-1/2 rounded-2xl rounded-br-none bg-white/5 animate-pulse" />
      </div>
      <div className="flex justify-start">
        <div className="h-16 w-3/4 rounded-2xl rounded-bl-none bg-white/5 animate-pulse" />
      </div>
    </div>
  );
}

export function ChatWindow() {
  const selectedTicket = useTicketStore((state) => state.selectedTicket);
  const messages = useTicketStore((state) => state.messages);
  const isLoadingMessages = useTicketStore((state) => state.isLoadingMessages);
  const chatError = useTicketStore((state) => state.chatError);
  const sendMessage = useTicketStore((state) => state.sendMessage);
  const updateTicketStatus = useTicketStore((state) => state.updateTicketStatus);
  const clearChatError = useTicketStore((state) => state.clearChatError);
  const subscribeToMessages = useTicketStore((state) => state.subscribeToMessages);

  const [messageDraft, setMessageDraft] = React.useState('');
  const [isSending, setIsSending] = React.useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!selectedTicket) return;
    return subscribeToMessages(selectedTicket.id);
  }, [selectedTicket?.id, subscribeToMessages]);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const isDraftValid = messageDraft.trim().length > 0 && messageDraft.length <= MAX_MESSAGE_LENGTH;

  const dispatchMessage = async () => {
    if (!isDraftValid || !selectedTicket || isSending) return;

    setIsSending(true);
    const delivered = await sendMessage(selectedTicket.id, messageDraft.trim(), 'Agent');
    setIsSending(false);

    if (delivered) setMessageDraft('');
  };

  const handleKeyboard = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      dispatchMessage();
    }
  };

  if (!selectedTicket) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-surface">
        <MessageSquare className="w-16 h-16 text-white/10 mb-4" />
        <p className="text-sm font-medium text-white/30">{UI.chat.emptySelectionTitle}</p>
        <p className="text-xs text-white/20 mt-1">{UI.chat.emptySelectionHint}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-surface">
      <div className="shrink-0 px-5 pt-5 pb-4 border-b border-white/5 backdrop-blur-sm">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-white/90 mb-1 truncate">{selectedTicket.title}</h2>
            <div className="flex items-center gap-2">
              <span className="text-sm text-white/50 truncate">{selectedTicket.customer_name}</span>
              <span className="text-xs text-white/20">•</span>
              <span className="text-xs text-white/30 truncate">{selectedTicket.customer_email}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs text-white/30 mr-1">{UI.chat.statusLabel}:</span>
          {TICKET_STATUSES.map((status) => {
            const isActive = selectedTicket.status === status;
            const palette = statusControl[status];
            return (
              <button
                key={status}
                onClick={() => updateTicketStatus(selectedTicket.id, status)}
                className={`px-2.5 py-1 text-xs font-medium rounded-full border transition-all duration-300 hover:scale-[1.03] ${
                  isActive ? palette.active : `bg-white/5 border-transparent ${palette.idle}`
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4">
        {isLoadingMessages ? (
          <MessageSkeleton />
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-white/20">
            <MessageSquare className="w-12 h-12 mb-3 opacity-40" />
            <p className="text-sm font-medium text-white/30">{UI.chat.noMessagesTitle}</p>
            <p className="text-xs text-white/20 mt-1">{UI.chat.noMessagesHint}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'Agent' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm transition-all duration-300 hover:scale-[1.02] ${
                    msg.sender === 'Agent'
                      ? 'bg-indigo-600/90 text-white rounded-br-none shadow-lg shadow-indigo-500/20'
                      : 'bg-white/5 text-white/80 rounded-bl-none border border-white/5'
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{msg.message_text}</p>
                  <span className={`text-xs mt-1 block ${msg.sender === 'Agent' ? 'text-indigo-200/70' : 'text-white/25'}`}>
                    {new Date(msg.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="shrink-0 px-5 py-4 border-t border-white/5 backdrop-blur-sm">
        {chatError && (
          <div className="flex items-center gap-2 mb-2 px-3 py-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span className="flex-1">{chatError}</span>
            <button onClick={clearChatError} className="text-rose-300/60 hover:text-rose-300 transition-colors">
              ✕
            </button>
          </div>
        )}

        <div className="flex gap-2">
          <Input
            value={messageDraft}
            onChange={(e) => setMessageDraft(e.target.value)}
            onKeyDown={handleKeyboard}
            maxLength={MAX_MESSAGE_LENGTH}
            placeholder={UI.chat.inputPlaceholder}
            className="flex-1"
          />
          <Button
            onClick={dispatchMessage}
            disabled={!isDraftValid || isSending}
            size="icon"
            className="transition-all duration-300 hover:scale-105"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>

        {messageDraft.length > MAX_MESSAGE_LENGTH * 0.9 && (
          <p className="text-xs text-white/30 mt-1.5 text-right">
            {messageDraft.length} / {MAX_MESSAGE_LENGTH}
          </p>
        )}
      </div>
    </div>
  );
}
