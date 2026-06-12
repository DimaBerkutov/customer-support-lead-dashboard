"use client";

import * as React from 'react';
import { useEffect } from 'react';
import { TicketList, ChatWindow, AiInsights } from '@/features/tickets/components';
import { Sparkles, MessageSquare, ListFilter } from 'lucide-react';
import { useTicketStore } from '@/store/useTicketStore';
import { AnalyticsScreen } from '@/features/tickets/screens/Analytics';
import { SettingsScreen } from '@/features/tickets/screens/Settings';
import { UI } from '@/constants/uiStrings';

export default function HomePage() {
  const currentView = useTicketStore((s) => s.currentView);
  const fetchTickets = useTicketStore((s) => s.fetchTickets);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  switch (currentView) {
    case 'analytics':
      return <AnalyticsScreen />;
    case 'settings':
      return <SettingsScreen />;
    default:
      return (
        <div className="h-full flex flex-col">
          <header className="shrink-0 h-14 glass border-b border-white/5 flex items-center px-6 gap-6">
            <div className="flex items-center gap-2 text-white/60 text-sm">
              <ListFilter className="w-4 h-4" />
              <span>{UI.workspace.tickets}</span>
            </div>
            <div className="h-5 w-px bg-white/10" />
            <div className="flex items-center gap-2 text-white/60 text-sm">
              <MessageSquare className="w-4 h-4" />
              <span>{UI.workspace.chat}</span>
            </div>
            <div className="h-5 w-px bg-white/10" />
            <div className="flex items-center gap-2 text-indigo-400 text-sm font-medium">
              <Sparkles className="w-4 h-4" />
              <span>{UI.workspace.aiInsights}</span>
            </div>
          </header>

          <div className="flex-1 grid grid-cols-12 gap-0 min-h-0">
            <div className="col-span-3 border-r border-white/5 h-full overflow-hidden">
              <TicketList />
            </div>

            <div className="col-span-5 h-full overflow-hidden">
              <ChatWindow />
            </div>

            <div className="col-span-4 h-full overflow-hidden">
              <AiInsights />
            </div>
          </div>
        </div>
      );
  }
}