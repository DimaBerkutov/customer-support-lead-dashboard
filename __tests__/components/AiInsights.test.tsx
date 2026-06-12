import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { AiInsights } from '@/features/tickets/components/AiInsights';

import type { Ticket, AiInsight } from '@/types';

const mockSetAiInsights = vi.fn();
const mockSetLoadingAi = vi.fn();
const mockSendMessage = vi.fn();

const fallbackInsight: AiInsight = {
  sentiment: 'Neutral',
  summary: 'Unable to analyze this ticket.',
  suggestedReplies: ['Thank you for reaching out. We are working on a solution.'],
};

vi.mock('@/store/useTicketStore', () => ({
  useTicketStore: (selector: (state: Record<string, unknown>) => unknown) => {
    const state = {
      selectedTicket: mockSelectedTicket,
      aiInsights: mockAiInsights,
      isLoadingAi: mockIsLoadingAi,
      setAiInsights: mockSetAiInsights,
      setLoadingAi: mockSetLoadingAi,
      sendMessage: mockSendMessage,
    };
    return selector(state);
  },
}));

let mockSelectedTicket: Ticket | null = null;
let mockAiInsights: AiInsight | null = null;
let mockIsLoadingAi = false;
let pendingFetchResolve: ((value: Response) => void) | null = null;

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

beforeEach(() => {
  vi.clearAllMocks();
  mockSelectedTicket = null;
  mockAiInsights = null;
  mockIsLoadingAi = false;
  pendingFetchResolve = null;

  globalThis.fetch = vi.fn(
    () =>
      new Promise<Response>((resolve) => {
        pendingFetchResolve = resolve;
      })
  ) as typeof fetch;
});

afterEach(() => {
  pendingFetchResolve = null;
});

describe('AiInsights', () => {
  it('renders empty state when no ticket is selected', () => {
    render(<AiInsights />);
    expect(screen.getByText('AI analysis will appear')).toBeInTheDocument();
    expect(screen.getByText('once you select a ticket')).toBeInTheDocument();
  });

  it('shows loading skeleton when AI is loading and no insights yet', () => {
    mockSelectedTicket = seedTicket();
    mockIsLoadingAi = true;
    mockAiInsights = null;

    render(<AiInsights />);
    expect(screen.getByText('Analyzing ticket text...')).toBeInTheDocument();
  });

  it('renders angry sentiment badge', () => {
    mockSelectedTicket = seedTicket();
    mockIsLoadingAi = false;
    mockAiInsights = {
      sentiment: 'Angry',
      summary: 'Critical complaint.',
      suggestedReplies: ['We apologize.', 'Escalating now.'],
    };

    render(<AiInsights />);
    expect(screen.getByText('Frustrated')).toBeInTheDocument();
    expect(screen.getByText('Critical complaint.')).toBeInTheDocument();
  });

  it('renders happy sentiment badge', () => {
    mockSelectedTicket = seedTicket();
    mockIsLoadingAi = false;
    mockAiInsights = {
      sentiment: 'Happy',
      summary: 'Positive interaction.',
      suggestedReplies: ['Glad we could help!'],
    };

    render(<AiInsights />);
    expect(screen.getByText('Positive')).toBeInTheDocument();
    expect(screen.getByText('Positive interaction.')).toBeInTheDocument();
  });

  it('renders neutral sentiment badge', () => {
    mockSelectedTicket = seedTicket();
    mockIsLoadingAi = false;
    mockAiInsights = {
      sentiment: 'Neutral',
      summary: 'Standard request.',
      suggestedReplies: ['Got your question.'],
    };

    render(<AiInsights />);
    expect(screen.getByText('Neutral')).toBeInTheDocument();
  });

  it('renders suggested reply buttons', () => {
    mockSelectedTicket = seedTicket();
    mockIsLoadingAi = false;
    mockAiInsights = {
      sentiment: 'Neutral',
      summary: 'Ok.',
      suggestedReplies: ['Reply A', 'Reply B'],
    };

    render(<AiInsights />);
    expect(screen.getByText('Reply A')).toBeInTheDocument();
    expect(screen.getByText('Reply B')).toBeInTheDocument();
  });

  it('sends message when clicking a suggested reply', async () => {
    const user = userEvent.setup();
    mockSelectedTicket = seedTicket();
    mockIsLoadingAi = false;
    mockAiInsights = {
      sentiment: 'Happy',
      summary: 'Great feedback.',
      suggestedReplies: ['Thank you for your feedback!'],
    };

    render(<AiInsights />);
    await user.click(screen.getByText('Thank you for your feedback!'));
    expect(mockSendMessage).toHaveBeenCalledWith(
      'ticket-1',
      'Thank you for your feedback!',
      'Agent'
    );
  });

  it('triggers AI fetch when ticket changes', async () => {
    mockSelectedTicket = seedTicket();
    mockIsLoadingAi = false;
    mockAiInsights = null;

    render(<AiInsights />);

    expect(mockSetLoadingAi).toHaveBeenCalledWith(true);
    expect(mockSetAiInsights).toHaveBeenCalledWith(null);

    pendingFetchResolve?.({
      ok: true,
      json: () =>
        Promise.resolve({
          sentiment: 'Neutral',
          summary: 'Test summary',
          suggestedReplies: ['One', 'Two'],
        }),
    } as unknown as Response);

    await waitFor(() => {
      expect(mockSetAiInsights).toHaveBeenCalledWith({
        sentiment: 'Neutral',
        summary: 'Test summary',
        suggestedReplies: ['One', 'Two'],
      });
    });
  });

  it('falls back on fetch error', async () => {
    mockSelectedTicket = seedTicket();
    mockIsLoadingAi = false;
    mockAiInsights = null;

    render(<AiInsights />);

    pendingFetchResolve?.({
      ok: false,
      status: 500,
    } as unknown as Response);

    await waitFor(() => {
      expect(mockSetAiInsights).toHaveBeenCalledWith(fallbackInsight);
    });
  });
});