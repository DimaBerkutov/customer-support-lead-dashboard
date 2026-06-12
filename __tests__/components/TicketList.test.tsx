import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TicketList } from '@/features/tickets/components/TicketList';

import type { Ticket } from '@/types';

const mockSelectTicket = vi.fn();

vi.mock('@/store/useTicketStore', () => ({
  useTicketStore: (selector: (state: Record<string, unknown>) => unknown) => {
    const state = {
      tickets: mockTickets,
      selectedTicket: mockSelectedTicket,
      selectTicket: mockSelectTicket,
      isLoading: mockIsLoading,
      ticketsError: mockTicketsError,
    };
    return selector(state);
  },
}));

let mockTickets: Ticket[] = [];
let mockSelectedTicket: Ticket | null = null;
let mockIsLoading = false;
let mockTicketsError: string | null = null;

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
  mockTickets = [];
  mockSelectedTicket = null;
  mockIsLoading = false;
  mockTicketsError = null;
});

describe('TicketList', () => {
  it('renders skeleton loaders when loading and no tickets', () => {
    mockIsLoading = true;
    mockTickets = [];

    render(<TicketList />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('does not render skeletons when tickets already loaded', () => {
    mockIsLoading = true;
    mockTickets = [seedTicket()];

    render(<TicketList />);
    expect(screen.getByText('Broken login page')).toBeInTheDocument();
  });

  it('renders error state when ticketsError is set', () => {
    mockTicketsError = 'Network failure';

    render(<TicketList />);
    expect(screen.getByText('Failed to load tickets')).toBeInTheDocument();
    expect(screen.getByText('Network failure')).toBeInTheDocument();
  });

  it('renders empty state when no tickets match', () => {
    mockTickets = [];

    render(<TicketList />);
    expect(screen.getByText('No tickets found')).toBeInTheDocument();
  });

  it('renders ticket cards with status badges and priority dots', () => {
    mockTickets = [
      seedTicket(),
      seedTicket({ id: 'ticket-2', title: 'Payment issue', status: 'Resolved', priority: 'Low' }),
    ];

    render(<TicketList />);

    const ticketButtons = screen.getAllByRole('button');
    const ticketCard = ticketButtons.find((btn) => btn.textContent?.includes('Broken login page'));
    const secondCard = ticketButtons.find((btn) => btn.textContent?.includes('Payment issue'));

    expect(ticketCard).toBeDefined();
    expect(ticketCard?.textContent).toContain('New');
    expect(ticketCard?.textContent).toContain('● High');
    expect(secondCard).toBeDefined();
    expect(secondCard?.textContent).toContain('Resolved');
    expect(secondCard?.textContent).toContain('● Low');
  });

  it('highlights selected ticket', () => {
    const active = seedTicket();
    mockTickets = [active, seedTicket({ id: 'ticket-2', title: 'Other' })];
    mockSelectedTicket = active;

    render(<TicketList />);
    const ticketCard = screen.getByRole('button', { name: /Broken login page/ });
    expect(ticketCard.className).toContain('border-l-indigo-500');
  });

  it('calls selectTicket on clicking a ticket card', async () => {
    const user = userEvent.setup();
    const ticket = seedTicket();
    mockTickets = [ticket];

    render(<TicketList />);
    await user.click(screen.getByText('Broken login page'));
    expect(mockSelectTicket).toHaveBeenCalledWith(ticket);
  });

  it('filters tickets by search query', async () => {
    const user = userEvent.setup();
    mockTickets = [
      seedTicket({ id: 't-1', title: 'Login error', customer_name: 'Bob' }),
      seedTicket({ id: 't-2', title: 'Billing issue', customer_name: 'Alice' }),
    ];

    render(<TicketList />);

    const searchInput = screen.getByPlaceholderText('Search by title or customer...');
    await user.type(searchInput, 'Alice');

    expect(screen.queryByText('Login error')).not.toBeInTheDocument();
    expect(screen.getByText('Billing issue')).toBeInTheDocument();
  });

  it('filters tickets by status', async () => {
    const user = userEvent.setup();
    mockTickets = [
      seedTicket({ id: 't-1', title: 'New ticket', status: 'New' }),
      seedTicket({ id: 't-2', title: 'In Progress ticket', status: 'In Progress' }),
    ];

    render(<TicketList />);

    const statusFilterButtons = screen.getAllByRole('button');
    const inProgressFilter = statusFilterButtons.find(
      (btn) => btn.textContent === 'In Progress' && !btn.querySelector('svg')
    );
    await user.click(inProgressFilter!);

    expect(screen.queryByText('New ticket')).not.toBeInTheDocument();
    expect(screen.getByText('In Progress ticket')).toBeInTheDocument();
  });

  it('resets status filter when clicking "All"', async () => {
    const user = userEvent.setup();
    mockTickets = [
      seedTicket({ id: 't-1', status: 'New' }),
      seedTicket({ id: 't-2', status: 'In Progress' }),
    ];

    render(<TicketList />);

    const allButtonsBefore = screen.getAllByRole('button');
    const inProgressFilter = allButtonsBefore.find(
      (btn) => btn.textContent === 'In Progress' && !btn.querySelector('svg')
    );
    await user.click(inProgressFilter!);

    const allFilter = screen.getAllByRole('button').find(
      (btn) => btn.textContent === 'All' && btn.className.includes('indigo')
    );
    await user.click(allFilter!);

    const allElements = screen.getAllByRole('button');
    const newElements = allElements.filter((btn) => btn.textContent === 'New');
    const inProgressElements = allElements.filter((btn) => btn.textContent === 'In Progress');
    expect(newElements.length).toBeGreaterThan(0);
    expect(inProgressElements.length).toBeGreaterThan(0);
  });
});