"use client";

import * as React from 'react';
import { Sparkles, Loader2, Lightbulb, ThumbsUp, ThumbsDown, Minus, MessageSquare } from 'lucide-react';

import { useTicketStore } from '@/store/useTicketStore';

import { Button } from '@/components/ui';

import { UI, SENTIMENT_LABELS } from '@/constants/uiStrings';

import type { AiInsight, Sentiment } from '@/types';

const sentimentMap: Record<Sentiment, { icon: typeof ThumbsUp; className: string }> = {
  Angry: { icon: ThumbsDown, className: 'bg-red-500/15 text-red-400 border border-red-500/20' },
  Neutral: { icon: Minus, className: 'bg-white/5 text-white/60 border border-white/10' },
  Happy: { icon: ThumbsUp, className: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' },
};

const fallbackInsight: AiInsight = {
  sentiment: 'Neutral',
  summary: UI.ai.fallbackSummary,
  suggestedReplies: [UI.ai.fallbackReply],
};

export function AiInsights() {
  const selectedTicket = useTicketStore((s) => s.selectedTicket);
  const aiInsights = useTicketStore((s) => s.aiInsights);
  const isLoadingAi = useTicketStore((s) => s.isLoadingAi);
  const setAiInsights = useTicketStore((s) => s.setAiInsights);
  const setLoadingAi = useTicketStore((s) => s.setLoadingAi);
  const sendMessage = useTicketStore((s) => s.sendMessage);

  React.useEffect(() => {
    if (!selectedTicket) {
      setAiInsights(null);
      return;
    }

    const controller = new AbortController();

    setLoadingAi(true);
    setAiInsights(null);

    fetch('/api/ai/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: selectedTicket.text_content }),
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error(`AI service responded with ${response.status}`);
        return response.json() as Promise<AiInsight>;
      })
      .then((insight) => {
        if (!controller.signal.aborted) setAiInsights(insight);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setAiInsights(fallbackInsight);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingAi(false);
      });

    return () => controller.abort();
  }, [selectedTicket?.id, setAiInsights, setLoadingAi]);

  const injectSuggestedReply = (replyText: string) => {
    if (!selectedTicket) return;
    void sendMessage(selectedTicket.id, replyText, 'Agent');
  };

  if (!selectedTicket) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-surface-elevated border-l border-white/5">
        <Sparkles className="w-16 h-16 text-indigo-500/10 mb-4" />
        <p className="text-sm font-medium text-white/30">{UI.ai.emptyTitle}</p>
        <p className="text-xs text-white/20 mt-1">{UI.ai.emptyHint}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-surface-elevated border-l border-white/5">
      <div className="shrink-0 px-5 pt-5 pb-4 border-b border-white/5 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-400" />
          <h3 className="text-base font-bold text-white/90">{UI.ai.title}</h3>
        </div>
      </div>

      {isLoadingAi || !aiInsights ? (
        <div className="flex-1 flex flex-col items-center justify-center px-5">
          <Loader2 className="w-10 h-10 text-indigo-400 animate-spin mb-4" />
          <p className="text-sm text-white/40 text-center">{UI.ai.loading}</p>
          <div className="mt-6 w-full space-y-3">
            <div className="h-4 bg-white/5 rounded animate-pulse w-3/4 mx-auto" />
            <div className="h-4 bg-white/5 rounded animate-pulse w-1/2 mx-auto" />
            <div className="h-20 bg-white/5 rounded animate-pulse mt-6" />
            <div className="h-20 bg-white/5 rounded animate-pulse" />
            <div className="h-20 bg-white/5 rounded animate-pulse" />
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          <section>
            <h4 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">{UI.ai.sentimentLabel}</h4>
            {(() => {
              const sentiment = sentimentMap[aiInsights.sentiment];
              const SentimentIcon = sentiment.icon;
              return (
                <div className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-all duration-300 hover:scale-105 ${sentiment.className}`}>
                  <SentimentIcon className="w-3.5 h-3.5 mr-1.5" />
                  {SENTIMENT_LABELS[aiInsights.sentiment]}
                </div>
              );
            })()}
          </section>

          <section>
            <h4 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">{UI.ai.summaryLabel}</h4>
            <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl px-4 py-3 shadow-lg shadow-indigo-500/5">
              <div className="flex gap-2">
                <Lightbulb className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                <p className="text-sm text-white/80 leading-relaxed">{aiInsights.summary}</p>
              </div>
            </div>
          </section>

          <section>
            <h4 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3">{UI.ai.repliesLabel}</h4>
            <div className="space-y-2">
              {aiInsights.suggestedReplies.map((reply) => (
                <Button
                  key={reply}
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-sm h-auto py-2.5 px-3 hover:scale-[1.02] transition-all duration-300"
                  onClick={() => injectSuggestedReply(reply)}
                >
                  <MessageSquare className="w-3.5 h-3.5 mr-2 shrink-0 text-indigo-400" />
                  <span className="text-left whitespace-normal">{reply}</span>
                </Button>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
