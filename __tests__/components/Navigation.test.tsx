import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Navigation } from '@/components/Navigation';

import type { DashboardView } from '@/types';

const mockSetCurrentView = vi.fn();
let mockCurrentView: DashboardView = 'tickets';

vi.mock('@/store/useTicketStore', () => ({
  useTicketStore: (selector: (state: Record<string, unknown>) => unknown) => {
    const state = {
      currentView: mockCurrentView,
      setCurrentView: mockSetCurrentView,
    };
    return selector(state);
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  mockCurrentView = 'tickets';
});

describe('Navigation', () => {
  it('renders brand name', () => {
    render(<Navigation />);
    expect(screen.getByText('SupportHub')).toBeInTheDocument();
  });

  it('renders all three nav buttons', () => {
    render(<Navigation />);
    expect(screen.getByText('Tickets')).toBeInTheDocument();
    expect(screen.getByText('Analytics')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('highlights Tickets as active by default', () => {
    render(<Navigation />);
    const ticketsButton = screen.getByText('Tickets');
    expect(ticketsButton.className).toContain('bg-indigo-500/10');
  });

  it('calls setCurrentView when clicking Analytics', async () => {
    const user = userEvent.setup();
    render(<Navigation />);

    await user.click(screen.getByText('Analytics'));
    expect(mockSetCurrentView).toHaveBeenCalledWith('analytics');
  });

  it('calls setCurrentView when clicking Settings', async () => {
    const user = userEvent.setup();
    render(<Navigation />);

    await user.click(screen.getByText('Settings'));
    expect(mockSetCurrentView).toHaveBeenCalledWith('settings');
  });

  it('highlights Analytics when currentView is analytics', () => {
    mockCurrentView = 'analytics';
    render(<Navigation />);

    const analyticsButton = screen.getByText('Analytics');
    expect(analyticsButton.className).toContain('bg-indigo-500/10');
  });

  it('renders agent profile section', () => {
    render(<Navigation />);
    expect(screen.getByText('Support Agent')).toBeInTheDocument();
    expect(screen.getByText('support.agent@gmail.com')).toBeInTheDocument();
  });

  it('renders logout button', () => {
    render(<Navigation />);
    expect(screen.getByLabelText('Log out')).toBeInTheDocument();
  });
});