import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';

import { SettingsScreen } from '@/features/tickets/screens/Settings';

describe('SettingsScreen', () => {
  it('renders header', () => {
    render(<SettingsScreen />);
    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(screen.getByText('Manage your dashboard preferences')).toBeInTheDocument();
  });

  it('renders all four settings sections', () => {
    render(<SettingsScreen />);
    expect(screen.getByText('Agent profile')).toBeInTheDocument();
    expect(screen.getByText('Notification preferences')).toBeInTheDocument();
    expect(screen.getByText('Interface language')).toBeInTheDocument();
    expect(screen.getByText('AI integrations')).toBeInTheDocument();
  });

  it('renders section descriptions', () => {
    render(<SettingsScreen />);
    expect(screen.getByText('Name, email and contact details shown in chats')).toBeInTheDocument();
    expect(screen.getByText('Choose when to be alerted about new tickets')).toBeInTheDocument();
    expect(screen.getByText('Switch between available display languages')).toBeInTheDocument();
    expect(screen.getByText('Configure API keys for insight generation')).toBeInTheDocument();
  });
});