
export const SEED_LOG = {
  start: '🌱 Seeding Supabase with sample data...',
  cleared: '♻️  Previous records cleared.',
  ticketsInserted: (count: number): string => `✅ Inserted ${count} tickets:`,
  ticketLine: (id: string, title: string): string => `   [${id.slice(0, 8)}...] ${title}`,
  messagesInserted: (count: number): string => `✅ Inserted ${count} messages.`,
  done: '🎉 Seed completed successfully!',
} as const;

export const SEED_ERROR = {
  cleanupMessages: 'Failed to clear messages table',
  cleanupTickets: 'Failed to clear tickets table',
  insertTickets: 'Failed to insert tickets',
  insertMessages: 'Failed to insert messages',
  missingEnv: 'Missing Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)',
} as const;
