import 'dotenv/config';
import * as fs from 'fs';
import * as path from 'path';

import { createClient } from '@supabase/supabase-js';

import { SEED_LOG, SEED_ERROR } from './src/constants/seedLog';

import type { MessageSender, TicketPriority, TicketStatus } from './src/types';

const envPath = path.resolve('.env.local');
if (fs.existsSync(envPath) && !process.env.NEXT_PUBLIC_SUPABASE_URL) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if ((value.startsWith("'") && value.endsWith("'")) || (value.startsWith('"') && value.endsWith('"'))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(SEED_ERROR.missingEnv);
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

interface SeedTicket {
  title: string;
  customer_name: string;
  customer_email: string;
  status: TicketStatus;
  priority: TicketPriority;
  text_content: string;
}

interface SeedMessage {
  ticket_index: number;
  sender: MessageSender;
  message_text: string;
  created_at: string;
}

const tickets: SeedTicket[] = [
  {
    title: 'Delivery delay for order #4892',
    customer_name: 'John Doe',
    customer_email: 'john.doe@gmail.com',
    status: 'New',
    priority: 'High',
    text_content:
      'Good afternoon. My order #4892 was supposed to arrive on May 25th but still has not been delivered. The tracker has not updated for a week. Very disappointed with this service — I demand an immediate resolution!',
  },
  {
    title: 'Refund request for duplicated charge',
    customer_name: 'Alice Smith',
    customer_email: 'alice.smith@gmail.com',
    status: 'In Progress',
    priority: 'High',
    text_content:
      'Hello. When trying to pay for the subscription I was charged twice — on May 29th and May 30th, $19.90 each. The second charge needs to be refunded to my card. Receipt attached.',
  },
  {
    title: 'Report export feature is broken',
    customer_name: 'Michael Brown',
    customer_email: 'michael.brown@gmail.com',
    status: 'New',
    priority: 'Medium',
    text_content:
      'When I click the "Export to PDF" button it throws a 500 error. I tried both Chrome and Firefox — same result. Please fix it or suggest a workaround.',
  },
  {
    title: 'Question about the Business plan',
    customer_name: 'Emma Wilson',
    customer_email: 'emma.wilson@gmail.com',
    status: 'In Progress',
    priority: 'Low',
    text_content:
      'Could you tell me whether the Business plan includes unlimited API requests or if there is a limit? The information on the website is contradictory.',
  },
  {
    title: 'Google SSO authentication is broken',
    customer_name: 'David Miller',
    customer_email: 'david.miller@gmail.com',
    status: 'Resolved',
    priority: 'High',
    text_content:
      'Since June 1st I cannot sign in via Google — I get an "Invalid OAuth configuration" error. I switched to email login but it is inconvenient. Please bring SSO back.',
  },
];

const messagesData: SeedMessage[] = [
  {
    ticket_index: 0,
    sender: 'Customer',
    message_text: 'Where is my order #4892? The tracker has not worked for a week.',
    created_at: '2025-06-01T10:00:00Z',
  },
  {
    ticket_index: 0,
    sender: 'Agent',
    message_text: 'Hi John! I am checking the status of your shipment. Give me 5 minutes.',
    created_at: '2025-06-01T10:05:00Z',
  },
  {
    ticket_index: 0,
    sender: 'Customer',
    message_text: 'This is terrible service! I would like a full refund if the order does not arrive today.',
    created_at: '2025-06-01T10:12:00Z',
  },

  {
    ticket_index: 1,
    sender: 'Customer',
    message_text: 'I was charged twice for the subscription. Attaching a screenshot of the statement.',
    created_at: '2025-06-02T14:30:00Z',
  },
  {
    ticket_index: 1,
    sender: 'Agent',
    message_text: 'Alice, I confirm the duplicate charge. I am initiating a refund to your card within 3-5 business days.',
    created_at: '2025-06-02T14:45:00Z',
  },

  {
    ticket_index: 2,
    sender: 'Customer',
    message_text: 'The "Export to PDF" button returns a 500 error. This is critical for my work.',
    created_at: '2025-06-03T09:15:00Z',
  },

  {
    ticket_index: 3,
    sender: 'Customer',
    message_text: 'How many API requests does the Business plan include? The website says one thing, the contract another.',
    created_at: '2025-06-04T11:00:00Z',
  },
  {
    ticket_index: 3,
    sender: 'Agent',
    message_text: 'Emma, the Business plan includes 100,000 requests per month. The website info is outdated, we will fix it.',
    created_at: '2025-06-04T11:20:00Z',
  },

  {
    ticket_index: 4,
    sender: 'Customer',
    message_text: 'Google OAuth has been broken since June 1st. I get "Invalid OAuth configuration".',
    created_at: '2025-06-05T08:00:00Z',
  },
  {
    ticket_index: 4,
    sender: 'Agent',
    message_text: 'David, the issue is identified — OAuth credentials were being rotated. We are deploying a fix.',
    created_at: '2025-06-05T08:30:00Z',
  },
  {
    ticket_index: 4,
    sender: 'Agent',
    message_text: 'The fix is deployed. Please check — Google SSO should work now.',
    created_at: '2025-06-05T12:00:00Z',
  },
];

const NIL_UUID = '00000000-0000-0000-0000-000000000000';

async function seed(): Promise<void> {
  console.log(SEED_LOG.start);

  const { error: messagesCleanupError } = await supabase
    .from('messages')
    .delete()
    .neq('id', NIL_UUID);

  if (messagesCleanupError) {
    console.error(SEED_ERROR.cleanupMessages, messagesCleanupError);
    process.exit(1);
  }

  const { error: ticketsCleanupError } = await supabase
    .from('tickets')
    .delete()
    .neq('id', NIL_UUID);

  if (ticketsCleanupError) {
    console.error(SEED_ERROR.cleanupTickets, ticketsCleanupError);
    process.exit(1);
  }

  console.log(SEED_LOG.cleared);

  const { data: insertedTickets, error: ticketsError } = await supabase
    .from('tickets')
    .insert(tickets)
    .select();

  if (ticketsError || !insertedTickets) {
    console.error(SEED_ERROR.insertTickets, ticketsError);
    process.exit(1);
  }

  console.log(SEED_LOG.ticketsInserted(insertedTickets.length));
  insertedTickets.forEach((ticket) => console.log(SEED_LOG.ticketLine(ticket.id, ticket.title)));

  const messages = insertedTickets.flatMap((ticket, index) =>
    messagesData
      .filter((message) => message.ticket_index === index)
      .map((message) => ({
        ticket_id: ticket.id,
        sender: message.sender,
        message_text: message.message_text,
        created_at: message.created_at,
      }))
  );

  const { error: messagesError } = await supabase.from('messages').insert(messages);

  if (messagesError) {
    console.error(SEED_ERROR.insertMessages, messagesError);
    process.exit(1);
  }

  console.log(SEED_LOG.messagesInserted(messages.length));
  console.log(SEED_LOG.done);
  process.exit(0);
}

seed();
