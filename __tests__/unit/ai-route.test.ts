import { describe, it, expect, vi, beforeEach } from 'vitest';

import type { AiInsight } from '@/types';

const mockNextResponseJson = vi.fn((body: unknown, init?: ResponseInit) => {
  const status = init?.status ?? 200;
  return { body, status } as unknown as Response;
});

vi.mock('next/server', () => ({
  NextResponse: {
    json: (body: unknown, init?: ResponseInit) => mockNextResponseJson(body, init),
  },
}));

const { POST } = await import('@/app/api/ai/analyze/route');

function makeRequest(body: unknown) {
  return {
    json: async () => body,
  } as unknown as Parameters<typeof POST>[0];
}

describe('POST /api/ai/analyze', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 400 when text is missing', async () => {
    const response = await POST(makeRequest({}));
    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: 'The "text" parameter is required' });
  });

  it('returns 400 when text is an empty string', async () => {
    const response = await POST(makeRequest({ text: '' }));
    expect(response.status).toBe(400);
  });

  it('returns 400 when text is only whitespace', async () => {
    const response = await POST(makeRequest({ text: '   ' }));
    expect(response.status).toBe(400);
  });

  it('classifies angry sentiment with refund keyword', async () => {
    const response = await POST(makeRequest({ text: 'I want a refund for this broken product' }));
    expect(response.status).toBe(200);
    const body = response.body as unknown as AiInsight;
    expect(body.sentiment).toBe('Angry');
    expect(body.suggestedReplies).toHaveLength(3);
    expect(body.summary).toContain('dissatisfaction');
  });

  it('classifies angry sentiment with error keyword', async () => {
    const response = await POST(makeRequest({ text: 'The app keeps showing an error and crashes' }));
    expect(response.status).toBe(200);
    expect((response.body as unknown as AiInsight).sentiment).toBe('Angry');
  });

  it('classifies happy sentiment with thank keyword', async () => {
    const response = await POST(makeRequest({ text: 'Thank you so much for the great support!' }));
    expect(response.status).toBe(200);
    const body = response.body as unknown as AiInsight;
    expect(body.sentiment).toBe('Happy');
    expect(body.suggestedReplies).toHaveLength(3);
    expect(body.summary).toContain('Positive');
  });

  it('classifies happy sentiment with appreciate keyword', async () => {
    const response = await POST(makeRequest({ text: 'I really appreciate your help' }));
    expect(response.status).toBe(200);
    expect((response.body as unknown as AiInsight).sentiment).toBe('Happy');
  });

  it('classifies neutral sentiment for unrelated text', async () => {
    const response = await POST(makeRequest({ text: 'Can you tell me how to reset my password?' }));
    expect(response.status).toBe(200);
    const body = response.body as unknown as AiInsight;
    expect(body.sentiment).toBe('Neutral');
    expect(body.suggestedReplies).toHaveLength(3);
    expect(body.summary).toContain('Standard');
  });

  it('angry keywords take priority over happy keywords', async () => {
    const response = await POST(
      makeRequest({ text: 'Thank you but this is broken and I need a refund' })
    );
    expect((response.body as unknown as AiInsight).sentiment).toBe('Angry');
  });

  it('returns all required insight fields', async () => {
    const response = await POST(makeRequest({ text: 'Hello' }));
    const body = response.body as unknown as AiInsight;
    expect(body).toHaveProperty('sentiment');
    expect(body).toHaveProperty('summary');
    expect(body).toHaveProperty('suggestedReplies');
    expect(Array.isArray(body.suggestedReplies)).toBe(true);
    expect(body.suggestedReplies.length).toBeGreaterThanOrEqual(1);
  });
});