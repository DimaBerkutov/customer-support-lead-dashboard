import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

import { createSupabaseClient } from '@/utils/supabase/client';

import { UI } from '@/constants/uiStrings';
import { pickCustomerReply, randomReplyDelay } from '@/constants/simulation';

import { Ticket, Message, AiInsight, MessageSender, TicketStatus, DashboardView } from '@/types';

interface TicketState {
  tickets: Ticket[];
  selectedTicket: Ticket | null;
  messages: Message[];
  aiInsights: AiInsight | null;
  currentView: DashboardView;
  isLoading: boolean;
  isLoadingMessages: boolean;
  isLoadingAi: boolean;
  ticketsError: string | null;
  chatError: string | null;

  setTickets: (tickets: Ticket[]) => void;
  setMessages: (messages: Message[]) => void;
  setAiInsights: (insights: AiInsight | null) => void;
  setCurrentView: (view: DashboardView) => void;
  setLoadingAi: (loading: boolean) => void;
  clearChatError: () => void;

  fetchTickets: () => Promise<void>;
  selectTicket: (ticket: Ticket) => Promise<void>;
  sendMessage: (ticketId: string, content: string, sender: MessageSender) => Promise<boolean>;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => Promise<boolean>;
  subscribeToMessages: (ticketId: string) => () => void;
}

const resolveErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'Unknown error';

const pendingReplyTimers = new Map<string, ReturnType<typeof setTimeout>>();

function scheduleCustomerReply(ticketId: string): void {
  const existing = pendingReplyTimers.get(ticketId);
  if (existing) clearTimeout(existing);

  const timer = setTimeout(async () => {
    pendingReplyTimers.delete(ticketId);

    const supabase = createSupabaseClient();
    if (!supabase) return;

    const { data, error } = await supabase
      .from('messages')
      .insert({ ticket_id: ticketId, message_text: pickCustomerReply(), sender: 'Customer' })
      .select()
      .single();

    if (error || !data) return;

    const incoming = data as Message;
    useTicketStore.setState((state) => {
      if (state.selectedTicket?.id !== incoming.ticket_id) return state;
      if (state.messages.some((msg) => msg.id === incoming.id)) return state;
      return { messages: [...state.messages, incoming] };
    });
  }, randomReplyDelay());

  pendingReplyTimers.set(ticketId, timer);
}

export const useTicketStore = create<TicketState>()(
  devtools(
    (set, get) => ({
      tickets: [],
      selectedTicket: null,
      messages: [],
      aiInsights: null,
      currentView: 'tickets',
      isLoading: false,
      isLoadingMessages: false,
      isLoadingAi: false,
      ticketsError: null,
      chatError: null,

      setTickets: (tickets) => set({ tickets }),
      setMessages: (messages) => set({ messages }),
      setAiInsights: (aiInsights) => set({ aiInsights }),
      setCurrentView: (currentView) => set({ currentView }),
      setLoadingAi: (isLoadingAi) => set({ isLoadingAi }),
      clearChatError: () => set({ chatError: null }),

      fetchTickets: async () => {
        const supabase = createSupabaseClient();

        if (!supabase) {
          set({
            tickets: [],
            isLoading: false,
            ticketsError: UI.errors.dbConnection,
          });
          return;
        }

        set({ isLoading: true, ticketsError: null });

        const { data, error } = await supabase
          .from('tickets')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          set({ tickets: [], isLoading: false, ticketsError: error.message });
          return;
        }

        const tickets = (data ?? []) as Ticket[];
        set({ tickets, isLoading: false });

        if (!get().selectedTicket && tickets.length > 0) {
          await get().selectTicket(tickets[0]);
        }
      },

      selectTicket: async (ticket) => {
        const supabase = createSupabaseClient();

        set({
          selectedTicket: ticket,
          aiInsights: null,
          messages: [],
          chatError: null,
          isLoadingMessages: true,
        });

        if (!supabase) {
          set({ isLoadingMessages: false });
          return;
        }

        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .eq('ticket_id', ticket.id)
          .order('created_at', { ascending: true });

        if (error) {
          set({ messages: [], isLoadingMessages: false, chatError: error.message });
          return;
        }

        set({ messages: (data ?? []) as Message[], isLoadingMessages: false });
      },

      sendMessage: async (ticketId, content, sender) => {
        const supabase = createSupabaseClient();

        if (!supabase) {
          set({ chatError: UI.errors.dbConnection });
          return false;
        }

        const optimisticMessage: Message = {
          id: crypto.randomUUID(),
          ticket_id: ticketId,
          sender,
          message_text: content,
          created_at: new Date().toISOString(),
        };

        set((state) => ({
          messages: [...state.messages, optimisticMessage],
          chatError: null,
        }));

        const { data, error } = await supabase
          .from('messages')
          .insert({ ticket_id: ticketId, message_text: content, sender })
          .select()
          .single();

        if (error) {
          set((state) => ({
            messages: state.messages.filter((msg) => msg.id !== optimisticMessage.id),
            chatError: `${UI.errors.sendMessage}: ${resolveErrorMessage(error)}`,
          }));
          return false;
        }

        const persisted = data as Message;
        set((state) => ({
          messages: state.messages.map((msg) =>
            msg.id === optimisticMessage.id ? persisted : msg
          ),
        }));

        if (sender === 'Agent') {
          scheduleCustomerReply(ticketId);
        }

        return true;
      },

      updateTicketStatus: async (ticketId, status) => {
        const supabase = createSupabaseClient();

        if (!supabase) {
          set({ chatError: UI.errors.dbConnection });
          return false;
        }

        const previous = get().tickets;
        const previousSelected = get().selectedTicket;

        set((state) => ({
          tickets: state.tickets.map((ticket) =>
            ticket.id === ticketId ? { ...ticket, status } : ticket
          ),
          selectedTicket:
            state.selectedTicket?.id === ticketId
              ? { ...state.selectedTicket, status }
              : state.selectedTicket,
          chatError: null,
        }));

        const { error } = await supabase.from('tickets').update({ status }).eq('id', ticketId);

        if (error) {
          set({
            tickets: previous,
            selectedTicket: previousSelected,
            chatError: `${UI.errors.updateStatus}: ${resolveErrorMessage(error)}`,
          });
          return false;
        }

        return true;
      },

      subscribeToMessages: (ticketId) => {
        const supabase = createSupabaseClient();
        if (!supabase) return () => {};

        const channel = supabase
          .channel(`messages:${ticketId}`)
          .on(
            'postgres_changes',
            { event: 'INSERT', schema: 'public', table: 'messages', filter: `ticket_id=eq.${ticketId}` },
            (payload) => {
              const incoming = payload.new as Message;
              set((state) => {
                const alreadyPresent = state.messages.some((msg) => msg.id === incoming.id);
                if (alreadyPresent) return state;
                return { messages: [...state.messages, incoming] };
              });
            }
          )
          .subscribe();

        return () => {
          supabase.removeChannel(channel);
        };
      },
    }),
    { name: 'TicketStore' }
  )
);
