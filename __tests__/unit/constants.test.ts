import { describe, it, expect, vi } from 'vitest';

import {
  UI,
  STATUS_FILTERS,
  PRIORITY_FILTERS,
  TICKET_STATUSES,
  SENTIMENT_LABELS,
} from '@/constants/uiStrings';

import {
  CUSTOMER_AUTO_REPLIES,
  CUSTOMER_REPLY_DELAY,
  pickCustomerReply,
  randomReplyDelay,
} from '@/constants/simulation';

import { SEED_LOG, SEED_ERROR } from '@/constants/seedLog';

describe('UI strings', () => {
  it('exposes all top-level UI keys', () => {
    const keys = Object.keys(UI) as (keyof typeof UI)[];
    expect(keys).toContain('brand');
    expect(keys).toContain('nav');
    expect(keys).toContain('workspace');
    expect(keys).toContain('ticketList');
    expect(keys).toContain('chat');
    expect(keys).toContain('ai');
    expect(keys).toContain('analytics');
    expect(keys).toContain('settings');
    expect(keys).toContain('errors');
    expect(keys).toContain('loading');
    expect(keys).toContain('loadingDashboard');
  });

  it('brand is a non-empty string', () => {
    expect(typeof UI.brand).toBe('string');
    expect(UI.brand.length).toBeGreaterThan(0);
  });
});

describe('STATUS_FILTERS', () => {
  it('first element is "All"', () => {
    expect(STATUS_FILTERS[0]).toBe('All');
  });

  it('contains all ticket statuses after "All"', () => {
    const statuses = STATUS_FILTERS.slice(1);
    expect(statuses).toEqual(['New', 'In Progress', 'Resolved']);
  });
});

describe('PRIORITY_FILTERS', () => {
  it('first element is "All"', () => {
    expect(PRIORITY_FILTERS[0]).toBe('All');
  });

  it('contains all priority levels after "All"', () => {
    const priorities = PRIORITY_FILTERS.slice(1);
    expect(priorities).toEqual(['High', 'Medium', 'Low']);
  });
});

describe('TICKET_STATUSES', () => {
  it('has exactly three statuses', () => {
    expect(TICKET_STATUSES).toEqual(['New', 'In Progress', 'Resolved']);
  });
});

describe('SENTIMENT_LABELS', () => {
  it('maps all three sentiments', () => {
    expect(SENTIMENT_LABELS).toEqual({
      Angry: 'Frustrated',
      Neutral: 'Neutral',
      Happy: 'Positive',
    });
  });
});

describe('CUSTOMER_AUTO_REPLIES', () => {
  it('contains at least one reply', () => {
    expect(CUSTOMER_AUTO_REPLIES.length).toBeGreaterThan(0);
  });

  it('every entry is a non-empty string', () => {
    for (const reply of CUSTOMER_AUTO_REPLIES) {
      expect(typeof reply).toBe('string');
      expect(reply.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('pickCustomerReply', () => {
  it('returns a string from CUSTOMER_AUTO_REPLIES', () => {
    for (let i = 0; i < 20; i++) {
      const reply = pickCustomerReply();
      expect(CUSTOMER_AUTO_REPLIES).toContain(reply);
    }
  });
});

describe('randomReplyDelay', () => {
  it('returns a number within the configured range', () => {
    const { min, max } = CUSTOMER_REPLY_DELAY;
    for (let i = 0; i < 20; i++) {
      const delay = randomReplyDelay();
      expect(delay).toBeGreaterThanOrEqual(min);
      expect(delay).toBeLessThanOrEqual(max);
    }
  });
});

describe('SEED_LOG', () => {
  it('exposes expected keys', () => {
    expect(Object.keys(SEED_LOG).sort()).toEqual(
      ['start', 'cleared', 'ticketsInserted', 'ticketLine', 'messagesInserted', 'done'].sort()
    );
  });

  it('ticketsInserted is a function that returns a string', () => {
    expect(typeof SEED_LOG.ticketsInserted).toBe('function');
    expect(SEED_LOG.ticketsInserted(5)).toContain('5');
  });

  it('ticketLine is a function that returns a string with id prefix', () => {
    const line = SEED_LOG.ticketLine('test-id-1234567890', 'My Title');
    expect(line).toContain('test-id-');
    expect(line).toContain('My Title');
  });
});

describe('SEED_ERROR', () => {
  it('exposes expected error keys', () => {
    expect(Object.keys(SEED_ERROR).sort()).toEqual(
      ['cleanupMessages', 'cleanupTickets', 'insertTickets', 'insertMessages', 'missingEnv'].sort()
    );
  });

  it('every value is a non-empty string', () => {
    for (const [, value] of Object.entries(SEED_ERROR)) {
      expect(typeof value).toBe('string');
      expect(value.length).toBeGreaterThan(0);
    }
  });
});