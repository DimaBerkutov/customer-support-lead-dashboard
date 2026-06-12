export type TicketStatus = 'New' | 'In Progress' | 'Resolved';
export type TicketPriority = 'Low' | 'Medium' | 'High';
export type Sentiment = 'Angry' | 'Neutral' | 'Happy';
export type MessageSender = 'Agent' | 'Customer';
export type DashboardView = 'tickets' | 'analytics' | 'settings';

export interface Ticket {
  id: string;
  title: string;
  customer_name: string;
  customer_email: string;
  status: TicketStatus;
  priority: TicketPriority;
  text_content: string;
  created_at: string;
}

export interface Message {
  id?: string;
  ticket_id: string;
  sender: MessageSender;
  message_text: string;
  created_at: string;
}

export interface AiInsight {
  sentiment: Sentiment;
  summary: string;
  suggestedReplies: string[];
}
