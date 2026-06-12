import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

import { AnalyticsScreen } from '@/features/tickets/screens/Analytics';

import type { Ticket } from '@/types';

let mockTickets: Ticket[] = [];

vi.mock('@/store/useTicketStore', () => ({
  useTicketStore: (selector: (state: Record<string, unknown>) => unknown) => {
    const state = { tickets: mockTickets };
    return selector(state);
  },
}));

function seedTicket(overrides: Partial<Ticket> = {}): Ticket {
  return {
    id: 'ticket-1',
    title: 'Test',
    customer_name: 'Alice',
    customer_email: 'alice@example.com',
    status: 'New',
    priority: 'High',
    text_content: 'Test content',
    created_at: '2025-06-01T10:00:00Z',
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  mockTickets = [];
});

describe('AnalyticsScreen', () => {
  it('renders header', () => {
    render(<AnalyticsScreen />);
    expect(screen.getByText('Analytics')).toBeInTheDocument();
    expect(screen.getByText('Live ticket statistics and agent activity')).toBeInTheDocument();
  });

  it('shows empty state when no tickets', () => {
    render(<AnalyticsScreen />);
    expect(screen.getByText('No tickets to analyze yet')).toBeInTheDocument();
  });

  it('renders stat cards with correct values', () => {
    mockTickets = [
      seedTicket(),
      seedTicket({ id: 't-2', status: 'Resolved', priority: 'Low' }),
      seedTicket({ id: 't-3', status: 'In Progress', priority: 'Medium' }),
    ];

    render(<AnalyticsScreen />);

    const totalCard = screen.getByText('3');
    expect(totalCard).toBeInTheDocument();

    const statusDistribution = screen.getByText('Status distribution');
    expect(statusDistribution).toBeInTheDocument();
  });

  it('displays status distribution bars', () => {
    mockTickets = [
      seedTicket(),
      seedTicket({ id: 't-2', status: 'Resolved', priority: 'Low' }),
    ];

    render(<AnalyticsScreen />);

    expect(screen.getByText('New')).toBeInTheDocument();
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('Resolved')).toBeInTheDocument();
  });
});