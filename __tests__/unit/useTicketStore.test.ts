import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act } from '@testing-library/react';

import type { Ticket, Message } from '@/types';

let mockFromImpl: (table: string) => Record<string, unknown> = () => ({ select: undefined } as unknown as Record<string, unknown>);

const mockChannel = {
  on: vi.fn().mockReturnThis(),
  subscribe: vi.fn(),
};
const mockRemoveChannel = vi.fn();

const mockSupabase = {
  from: (table: string) => mockFromImpl(table),
  channel: vi.fn().mockReturnValue(mockChannel),
  removeChannel: mockRemoveChannel,
};

let createClientReturnsNull = false;

vi.mock('@/utils/supabase/client', () => ({
  createSupabaseClient: () => (createClientReturnsNull ? null : mockSupabase),
}));

let useTicketStore: typeof import('@/store/useTicketStore').useTicketStore;

beforeEach(async () => {
  vi.clearAllMocks();
  vi.useFakeTimers();
  createClientReturnsNull = false;

  mockChannel.on.mockReturnValue(mockChannel);
  mockChannel.subscribe.mockReturnValue(mockChannel);

  const mod = await import('@/store/useTicketStore');
  useTicketStore = mod.useTicketStore;

  useTicketStore.setState({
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
  });
});

afterEach(() => {
  vi.useRealTimers();
});

function sampleTicket(overrides: Partial<Ticket> = {}): Ticket {
  return {
    id: 'ticket-1',
    title: 'Broken login page',
    customer_name: 'Alice',
    customer_email: 'alice@example.com',
    status: 'New',
    priority: 'High',
    text_content: 'Cannot log in after update',
    created_at: '2025-06-01T10:00:00Z',
    ...overrides,
  };
}

function sampleMessage(overrides: Partial<Message> = {}): Message {
  return {
    id: 'msg-1',
    ticket_id: 'ticket-1',
    sender: 'Customer',
    message_text: 'Hello, I need help.',
    created_at: '2025-06-01T10:00:00Z',
    ...overrides,
  };
}

function stubFrom(builderMap: Record<string, unknown>) {
  mockFromImpl = (table: string) => builderMap[table] ?? {};
}

function makeSelectChain<T>(data: T[], error: unknown = null) {
  return {
    select: vi.fn().mockReturnValue({
      order: vi.fn().mockResolvedValue({ data, error }),
      eq: vi.fn().mockReturnValue({
        order: vi.fn().mockResolvedValue({ data, error }),
      }),
    }),
  };
}

function makeInsertChain(data: unknown, error: unknown = null) {
  return {
    insert: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        single: vi.fn().mockResolvedValue({ data, error }),
      }),
    }),
  };
}

function makeUpdateChain(error: unknown = null) {
  return {
    update: vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ error }),
    }),
  };
}

describe('useTicketStore — simple setters & selectors', () => {
  it('initializes with default state', () => {
    const state = useTicketStore.getState();
    expect(state.tickets).toEqual([]);
    expect(state.selectedTicket).toBeNull();
    expect(state.messages).toEqual([]);
    expect(state.aiInsights).toBeNull();
    expect(state.currentView).toBe('tickets');
    expect(state.isLoading).toBe(false);
    expect(state.ticketsError).toBeNull();
  });

  it('setTickets replaces tickets array', () => {
    const tickets = [sampleTicket()];
    act(() => useTicketStore.getState().setTickets(tickets));
    expect(useTicketStore.getState().tickets).toEqual(tickets);
  });

  it('setMessages replaces messages array', () => {
    const messages = [sampleMessage()];
    act(() => useTicketStore.getState().setMessages(messages));
    expect(useTicketStore.getState().messages).toEqual(messages);
  });

  it('setAiInsights stores insight object', () => {
    const insight = { sentiment: 'Neutral' as const, summary: 'Ok', suggestedReplies: ['A', 'B'] };
    act(() => useTicketStore.getState().setAiInsights(insight));
    expect(useTicketStore.getState().aiInsights).toEqual(insight);
  });

  it('setCurrentView changes view', () => {
    act(() => useTicketStore.getState().setCurrentView('analytics'));
    expect(useTicketStore.getState().currentView).toBe('analytics');
  });

  it('setLoadingAi toggles AI loading flag', () => {
    act(() => useTicketStore.getState().setLoadingAi(true));
    expect(useTicketStore.getState().isLoadingAi).toBe(true);
  });

  it('clearChatError resets chatError to null', () => {
    useTicketStore.setState({ chatError: 'Oops' });
    act(() => useTicketStore.getState().clearChatError());
    expect(useTicketStore.getState().chatError).toBeNull();
  });
});

describe('fetchTickets', () => {
  it('sets tickets on successful fetch and auto-selects first', async () => {
    const tickets = [sampleTicket(), sampleTicket({ id: 'ticket-2', title: 'Second' })];
    const messages = [sampleMessage()];

    stubFrom({
      tickets: makeSelectChain(tickets),
      messages: makeSelectChain(messages),
    });

    await act(() => useTicketStore.getState().fetchTickets());

    const state = useTicketStore.getState();
    expect(state.tickets).toHaveLength(2);
    expect(state.isLoading).toBe(false);
    expect(state.ticketsError).toBeNull();
    expect(state.selectedTicket).not.toBeNull();
    expect(state.selectedTicket?.id).toBe('ticket-1');
  });

  it('does not auto-select if a ticket is already selected', async () => {
    useTicketStore.setState({ selectedTicket: sampleTicket({ id: 'already' }) });
    const tickets = [sampleTicket()];

    stubFrom({ tickets: makeSelectChain(tickets) });

    await act(() => useTicketStore.getState().fetchTickets());
    expect(useTicketStore.getState().selectedTicket?.id).toBe('already');
  });

  it('sets ticketsError on fetch failure', async () => {
    stubFrom({ tickets: makeSelectChain([], { message: 'Network error' }) });

    await act(() => useTicketStore.getState().fetchTickets());

    const state = useTicketStore.getState();
    expect(state.tickets).toEqual([]);
    expect(state.isLoading).toBe(false);
    expect(state.ticketsError).toBe('Network error');
  });

  it('returns empty array when createSupabaseClient returns null', async () => {
    createClientReturnsNull = true;

    const freshMod = await import('@/store/useTicketStore');
    const freshStore = freshMod.useTicketStore;

    await act(() => freshStore.getState().fetchTickets());

    const state = freshStore.getState();
    expect(state.tickets).toEqual([]);
    expect(state.ticketsError).toBe('Could not connect to the database.');
  });
});

describe('selectTicket', () => {
  it('loads messages for the selected ticket', async () => {
    const ticket = sampleTicket();
    const messages = [sampleMessage(), sampleMessage({ id: 'msg-2' })];

    stubFrom({ messages: makeSelectChain(messages) });

    await act(() => useTicketStore.getState().selectTicket(ticket));

    const state = useTicketStore.getState();
    expect(state.selectedTicket).toEqual(ticket);
    expect(state.messages).toHaveLength(2);
    expect(state.isLoadingMessages).toBe(false);
    expect(state.aiInsights).toBeNull();
  });

  it('sets chatError when messages fetch fails', async () => {
    stubFrom({ messages: makeSelectChain([], { message: 'Permission denied' }) });

    await act(() => useTicketStore.getState().selectTicket(sampleTicket()));

    const state = useTicketStore.getState();
    expect(state.messages).toEqual([]);
    expect(state.chatError).toBe('Permission denied');
  });
});

describe('sendMessage', () => {
  it('optimistically adds message and replaces on success', async () => {
    const ticket = sampleTicket();
    useTicketStore.setState({ selectedTicket: ticket });

    const persisted = sampleMessage({
      id: 'server-id',
      ticket_id: ticket.id,
      sender: 'Agent',
      message_text: 'Sure, looking into it.',
    });

    stubFrom({ messages: makeInsertChain(persisted) });

    let delivered: boolean = false;
    await act(async () => {
      delivered = await useTicketStore
        .getState()
        .sendMessage(ticket.id, 'Sure, looking into it.', 'Agent');
    });

    expect(delivered).toBe(true);
    const state = useTicketStore.getState();
    expect(state.messages).toHaveLength(1);
    expect(state.messages[0].id).toBe('server-id');
    expect(state.messages[0].message_text).toBe('Sure, looking into it.');
  });

  it('removes optimistic message and sets chatError on failure', async () => {
    const ticket = sampleTicket();
    useTicketStore.setState({ selectedTicket: ticket, messages: [] });

    stubFrom({ messages: makeInsertChain(null, { message: 'Insert failed' }) });

    let delivered: boolean = true;
    await act(async () => {
      delivered = await useTicketStore
        .getState()
        .sendMessage(ticket.id, 'Help', 'Agent');
    });

    expect(delivered).toBe(false);
    const state = useTicketStore.getState();
    expect(state.messages).toHaveLength(0);
    expect(state.chatError).toContain('Failed to send message');
  });

  it('sets dbConnection error when supabase client is null', async () => {
    const ticket = sampleTicket();
    useTicketStore.setState({ selectedTicket: ticket });

    createClientReturnsNull = true;
    const freshMod = await import('@/store/useTicketStore');
    const freshStore = freshMod.useTicketStore;

    let delivered: boolean = true;
    await act(async () => {
      delivered = await freshStore
        .getState()
        .sendMessage(ticket.id, 'Test', 'Agent');
    });

    expect(delivered).toBe(false);
    expect(freshStore.getState().chatError).toBe('Could not connect to the database.');
  });
});

describe('updateTicketStatus', () => {
  it('optimistically updates status and reverts on error', async () => {
    const ticket = sampleTicket({ status: 'New' });
    useTicketStore.setState({ tickets: [ticket], selectedTicket: ticket });

    stubFrom({ tickets: makeUpdateChain({ message: 'Update failed' }) });

    let succeeded: boolean = true;
    await act(async () => {
      succeeded = await useTicketStore
        .getState()
        .updateTicketStatus(ticket.id, 'In Progress');
    });

    expect(succeeded).toBe(false);
    const state = useTicketStore.getState();
    expect(state.tickets[0].status).toBe('New');
    expect(state.selectedTicket?.status).toBe('New');
    expect(state.chatError).toContain('Failed to update ticket status');
  });

  it('keeps optimistic update on success', async () => {
    const ticket = sampleTicket({ status: 'New' });
    useTicketStore.setState({ tickets: [ticket], selectedTicket: ticket });

    stubFrom({ tickets: makeUpdateChain() });

    let succeeded: boolean = false;
    await act(async () => {
      succeeded = await useTicketStore
        .getState()
        .updateTicketStatus(ticket.id, 'Resolved');
    });

    expect(succeeded).toBe(true);
    const state = useTicketStore.getState();
    expect(state.tickets[0].status).toBe('Resolved');
    expect(state.selectedTicket?.status).toBe('Resolved');
  });
});

describe('subscribeToMessages', () => {
  it('creates channel subscription and returns cleanup', () => {
    const cleanup = useTicketStore.getState().subscribeToMessages('ticket-1');

    expect(mockSupabase.channel).toHaveBeenCalledWith('messages:ticket-1');
    expect(mockChannel.on).toHaveBeenCalled();
    expect(mockChannel.subscribe).toHaveBeenCalled();

    expect(typeof cleanup).toBe('function');
    cleanup();
    expect(mockSupabase.removeChannel).toHaveBeenCalledWith(mockChannel);
  });

  it('returns noop cleanup when supabase client is null', () => {
    createClientReturnsNull = true;

    const state = useTicketStore.getState();
    const cleanup = state.subscribeToMessages('any-id');
    expect(cleanup).toBeInstanceOf(Function);
    cleanup();
  });
});