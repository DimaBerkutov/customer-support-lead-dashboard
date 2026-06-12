import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ChatWindow } from '@/features/tickets/components/ChatWindow';

import type { Ticket, Message, TicketStatus } from '@/types';

const mockSendMessage = vi.fn();
const mockUpdateTicketStatus = vi.fn();
const mockClearChatError = vi.fn();
const mockSubscribeToMessages = vi.fn().mockReturnValue(vi.fn());

vi.mock('@/store/useTicketStore', () => ({
  useTicketStore: (selector: (state: Record<string, unknown>) => unknown) => {
    const state = {
      selectedTicket: mockSelectedTicket,
      messages: mockMessages,
      isLoadingMessages: mockIsLoadingMessages,
      chatError: mockChatError,
      sendMessage: mockSendMessage,
      updateTicketStatus: mockUpdateTicketStatus,
      clearChatError: mockClearChatError,
      subscribeToMessages: mockSubscribeToMessages,
    };
    return selector(state);
  },
}));

let mockSelectedTicket: Ticket | null = null;
let mockMessages: Message[] = [];
let mockIsLoadingMessages = false;
let mockChatError: string | null = null;

function seedTicket(overrides: Partial<Ticket> = {}): Ticket {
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

function seedMessage(overrides: Partial<Message> = {}): Message {
  return {
    id: 'msg-1',
    ticket_id: 'ticket-1',
    sender: 'Customer',
    message_text: 'Hello, I need help.',
    created_at: '2025-06-01T10:00:00Z',
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  mockSelectedTicket = null;
  mockMessages = [];
  mockIsLoadingMessages = false;
  mockChatError = null;
  mockSendMessage.mockResolvedValue(true);
  mockUpdateTicketStatus.mockResolvedValue(true);
});

describe('ChatWindow', () => {
  it('renders empty selection state when no ticket is selected', () => {
    render(<ChatWindow />);
    expect(screen.getByText('Select a ticket')).toBeInTheDocument();
    expect(screen.getByText('to start a conversation')).toBeInTheDocument();
  });

  it('renders ticket header with customer info', () => {
    mockSelectedTicket = seedTicket();

    render(<ChatWindow />);
    expect(screen.getByText('Broken login page')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('alice@example.com')).toBeInTheDocument();
  });

  it('renders message loading skeleton', () => {
    mockSelectedTicket = seedTicket();
    mockIsLoadingMessages = true;

    render(<ChatWindow />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders empty messages hint when no messages exist', () => {
    mockSelectedTicket = seedTicket();
    mockIsLoadingMessages = false;
    mockMessages = [];

    render(<ChatWindow />);
    expect(screen.getByText('No messages yet')).toBeInTheDocument();
  });

  it('renders agent and customer messages with correct alignment', () => {
    mockSelectedTicket = seedTicket();
    mockMessages = [
      seedMessage({ id: 'm1', sender: 'Agent', message_text: 'How can I help?' }),
      seedMessage({ id: 'm2', sender: 'Customer', message_text: 'I have an issue' }),
    ];

    render(<ChatWindow />);

    const agentBubble = screen.getByText('How can I help?').closest('div');
    const customerBubble = screen.getByText('I have an issue').closest('div');

    expect(agentBubble?.parentElement?.className).toContain('justify-end');
    expect(customerBubble?.parentElement?.className).toContain('justify-start');
  });

  it('sends message on Enter key', async () => {
    const user = userEvent.setup();
    mockSelectedTicket = seedTicket();
    mockMessages = [];

    render(<ChatWindow />);

    const input = screen.getByPlaceholderText('Type a message...');
    await user.type(input, 'Looking into your case');
    await user.keyboard('{Enter}');

    expect(mockSendMessage).toHaveBeenCalledWith('ticket-1', 'Looking into your case', 'Agent');
  });

  it('sends message on Send button click', async () => {
    const user = userEvent.setup();
    mockSelectedTicket = seedTicket();

    render(<ChatWindow />);

    const input = screen.getByPlaceholderText('Type a message...');
    await user.type(input, 'Sure, hold on');

    const sendButton = document.querySelector('button[class*="hover:scale-105"]');
    expect(sendButton).not.toBeNull();
    await user.click(sendButton!);

    expect(mockSendMessage).toHaveBeenCalledWith('ticket-1', 'Sure, hold on', 'Agent');
  });

  it('disables send button when input is empty', () => {
    mockSelectedTicket = seedTicket();

    render(<ChatWindow />);
    const sendButton = document.querySelector('button[class*="hover:scale-105"]') as HTMLButtonElement;
    expect(sendButton.disabled).toBe(true);
  });

  it('displays chat error banner with dismiss button', async () => {
    const user = userEvent.setup();
    mockSelectedTicket = seedTicket();
    mockChatError = 'Failed to send message: Network error';

    render(<ChatWindow />);

    expect(screen.getByText('Failed to send message: Network error')).toBeInTheDocument();

    const dismissBtn = screen.getByText('✕');
    await user.click(dismissBtn);
    expect(mockClearChatError).toHaveBeenCalled();
  });

  it('changes ticket status via status buttons', async () => {
    const user = userEvent.setup();
    mockSelectedTicket = seedTicket({ status: 'New' });

    render(<ChatWindow />);

    const inProgressBtn = screen.getByText('In Progress');
    await user.click(inProgressBtn);

    expect(mockUpdateTicketStatus).toHaveBeenCalledWith('ticket-1', 'In Progress');
  });
});