import type { TicketStatus, TicketPriority, Sentiment } from '@/types';

export const UI = {
  brand: 'SupportHub',

  nav: {
    tickets: 'Tickets',
    analytics: 'Analytics',
    settings: 'Settings',
    agentName: 'Support Agent',
    agentEmail: 'support.agent@gmail.com',
    logout: 'Log out',
  },

  workspace: {
    tickets: 'Tickets',
    chat: 'Chat',
    aiInsights: 'AI Insights',
  },

  ticketList: {
    title: 'Tickets',
    searchPlaceholder: 'Search by title or customer...',
    emptyTitle: 'No tickets found',
    emptyHint: 'Adjust your filters or search query',
    errorTitle: 'Failed to load tickets',
    statusFilterLabel: 'Status',
    priorityFilterLabel: 'Priority',
    allFilter: 'All',
  },

  chat: {
    emptySelectionTitle: 'Select a ticket',
    emptySelectionHint: 'to start a conversation',
    noMessagesTitle: 'No messages yet',
    noMessagesHint: 'Start the conversation with the customer',
    inputPlaceholder: 'Type a message...',
    statusLabel: 'Status',
  },

  ai: {
    title: 'AI Insights',
    emptyTitle: 'AI analysis will appear',
    emptyHint: 'once you select a ticket',
    loading: 'Analyzing ticket text...',
    sentimentLabel: 'Customer sentiment',
    summaryLabel: 'Summary',
    repliesLabel: 'Suggested replies',
    fallbackSummary: 'Unable to analyze this ticket.',
    fallbackReply: 'Thank you for reaching out. We are working on a solution.',
  },

  analytics: {
    title: 'Analytics',
    subtitle: 'Ticket statistics and agent activity',
    totalTickets: 'Total tickets',
    openTickets: 'Open now',
    resolvedTickets: 'Resolved',
    highPriority: 'High priority',
    distributionTitle: 'Status distribution',
    priorityTitle: 'Priority breakdown',
    emptyTitle: 'No data to display',
    emptyHint: 'Tickets will appear here once they are loaded',
  },

  settings: {
    title: 'Settings',
    subtitle: 'Manage your dashboard preferences',
    sections: {
      profile: {
        title: 'Agent profile',
        description: 'Name, email and contact details shown in chats',
      },
      notifications: {
        title: 'Notification preferences',
        description: 'Choose when to be alerted about new tickets',
      },
      appearance: {
        title: 'Appearance',
        description: 'Theme and density of the dashboard interface',
      },
      ai: {
        title: 'AI integrations',
        description: 'Configure API keys used to generate insights',
      },
    },
  },

  errors: {
    dbConnection: 'Could not connect to the database.',
    loadTickets: 'Failed to load tickets.',
    loadMessages: 'Failed to load messages.',
    sendMessage: 'Failed to send message',
    updateStatus: 'Failed to update ticket status',
    boundaryTitle: 'Something went wrong',
    boundaryHint: 'An unexpected error occurred while rendering the dashboard. Try reloading the section.',
    retry: 'Retry',
  },

  loading: 'Loading...',
  loadingDashboard: 'Loading dashboard...',
} as const;

export const STATUS_FILTERS: ReadonlyArray<'All' | TicketStatus> = ['All', 'New', 'In Progress', 'Resolved'];
export const PRIORITY_FILTERS: ReadonlyArray<'All' | TicketPriority> = ['All', 'High', 'Medium', 'Low'];
export const TICKET_STATUSES: ReadonlyArray<TicketStatus> = ['New', 'In Progress', 'Resolved'];

export const SENTIMENT_LABELS: Record<Sentiment, string> = {
  Angry: 'Frustrated',
  Neutral: 'Neutral',
  Happy: 'Positive',
};
