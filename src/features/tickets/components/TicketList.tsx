"use client";

import * as React from 'react';
import { Search, AlertCircle, Clock, CheckCircle2, Inbox } from 'lucide-react';

import { useTicketStore } from '@/store/useTicketStore';

import { Input } from '@/components/ui';

import { UI, STATUS_FILTERS, PRIORITY_FILTERS } from '@/constants/uiStrings';

import type { Ticket } from '@/types';

type StatusFilter = (typeof STATUS_FILTERS)[number];
type PriorityFilter = (typeof PRIORITY_FILTERS)[number];

const statusBadge: Record<Ticket['status'], { label: string; icon: typeof AlertCircle; className: string }> = {
  New: { label: 'New', icon: AlertCircle, className: 'bg-rose-500/10 text-rose-400 border-rose-500/20' },
  'In Progress': { label: 'In Progress', icon: Clock, className: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  Resolved: { label: 'Resolved', icon: CheckCircle2, className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
};

const priorityDot: Record<Ticket['priority'], string> = {
  High: 'text-rose-400',
  Medium: 'text-amber-400',
  Low: 'text-blue-400',
};

const formatRelativeDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-US', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

function TicketCardSkeleton() {
  return (
    <div className="p-4 border-b border-white/5 space-y-3">
      <div className="flex gap-2">
        <div className="h-5 w-20 rounded-full bg-white/5 animate-pulse" />
        <div className="h-5 w-14 rounded-full bg-white/5 animate-pulse" />
      </div>
      <div className="h-4 w-3/4 rounded bg-white/5 animate-pulse" />
      <div className="h-3 w-1/2 rounded bg-white/5 animate-pulse" />
    </div>
  );
}

export function TicketList() {
  const tickets = useTicketStore((state) => state.tickets);
  const selectedTicket = useTicketStore((state) => state.selectedTicket);
  const selectTicket = useTicketStore((state) => state.selectTicket);
  const isLoading = useTicketStore((state) => state.isLoading);
  const ticketsError = useTicketStore((state) => state.ticketsError);

  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('All');
  const [priorityFilter, setPriorityFilter] = React.useState<PriorityFilter>('All');

  const filteredTickets = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tickets.filter((ticket) => {
      if (statusFilter !== 'All' && ticket.status !== statusFilter) return false;
      if (priorityFilter !== 'All' && ticket.priority !== priorityFilter) return false;

      if (!query) return true;
      return (
        ticket.title.toLowerCase().includes(query) ||
        ticket.customer_name.toLowerCase().includes(query)
      );
    });
  }, [tickets, searchQuery, statusFilter, priorityFilter]);

  const renderList = () => {
    if (isLoading && tickets.length === 0) {
      return Array.from({ length: 6 }).map((_, idx) => <TicketCardSkeleton key={idx} />);
    }

    if (ticketsError) {
      return (
        <div className="flex flex-col items-center justify-center h-full px-6 text-center">
          <AlertCircle className="w-10 h-10 text-rose-400/60 mb-3" />
          <p className="text-sm font-medium text-white/70">{UI.ticketList.errorTitle}</p>
          <p className="text-xs text-white/30 mt-1">{ticketsError}</p>
        </div>
      );
    }

    if (filteredTickets.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-full px-6 text-center">
          <Inbox className="w-12 h-12 text-white/10 mb-3" />
          <p className="text-sm font-medium text-white/40">{UI.ticketList.emptyTitle}</p>
          <p className="text-xs text-white/25 mt-1">{UI.ticketList.emptyHint}</p>
        </div>
      );
    }

    return filteredTickets.map((ticket) => {
      const badge = statusBadge[ticket.status];
      const StatusIcon = badge.icon;
      const isActive = selectedTicket?.id === ticket.id;

      return (
        <button
          key={ticket.id}
          onClick={() => selectTicket(ticket)}
          className={`w-full text-left p-4 border-b border-white/5 transition-all duration-300 cursor-pointer hover:bg-white/[0.05] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 ${
            isActive ? 'bg-indigo-500/10 border-l-2 border-l-indigo-500' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border ${badge.className}`}>
              <StatusIcon className="w-3 h-3" />
              {badge.label}
            </span>
            <span className={`text-xs font-medium ${priorityDot[ticket.priority]}`}>● {ticket.priority}</span>
          </div>

          <h3 className={`text-sm font-medium mb-1 line-clamp-1 ${isActive ? 'text-indigo-300' : 'text-white/90'}`}>
            {ticket.title}
          </h3>
          <p className="text-xs text-white/40 line-clamp-2 mb-2">{ticket.text_content}</p>

          <div className="flex items-center justify-between text-xs text-white/30">
            <span className="truncate">{ticket.customer_name}</span>
            <span className="shrink-0">{formatRelativeDate(ticket.created_at)}</span>
          </div>
        </button>
      );
    });
  };

  return (
    <div className="h-full flex flex-col bg-surface">
      <div className="shrink-0 p-4 border-b border-white/5">
        <h2 className="text-lg font-semibold mb-4 text-white/90">{UI.ticketList.title}</h2>

        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={UI.ticketList.searchPlaceholder}
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-1.5 mb-2">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-2.5 py-1 text-xs font-medium rounded-full transition-all duration-300 ${
                statusFilter === status
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                  : 'bg-white/5 text-white/40 hover:bg-white/[0.07] hover:text-white/60 border border-transparent'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRIORITY_FILTERS.map((priority) => (
            <button
              key={priority}
              onClick={() => setPriorityFilter(priority)}
              className={`px-2.5 py-1 text-xs font-medium rounded-full transition-all duration-300 ${
                priorityFilter === priority
                  ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                  : 'bg-white/5 text-white/40 hover:bg-white/[0.07] hover:text-white/60 border border-transparent'
              }`}
            >
              {priority}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">{renderList()}</div>
    </div>
  );
}
