import { NextRequest, NextResponse } from 'next/server';

import type { AiInsight, Sentiment } from '@/types';

const ANGRY_KEYWORDS = ['refund', 'bad', 'broken', 'error', 'delay', 'angry', 'frustrated', 'complaint', 'not working', 'failed', 'crash', 'urgent'];
const HAPPY_KEYWORDS = ['thank', 'thanks', 'great', 'awesome', 'superb', 'resolved', 'perfect', 'love', 'appreciate'];

const ANALYSIS_DELAY_MS = 1500;

function classifySentiment(text: string): AiInsight {
  const normalized = text.toLowerCase();
  const isAngry = ANGRY_KEYWORDS.some((kw) => normalized.includes(kw));
  const isHappy = HAPPY_KEYWORDS.some((kw) => normalized.includes(kw));

  let sentiment: Sentiment;
  let summary: string;
  let suggestedReplies: string[];

  if (isAngry) {
    sentiment = 'Angry';
    summary = 'Critical complaint. The customer is expressing strong dissatisfaction with the service or product.';
    suggestedReplies = [
      'We sincerely apologize. We are escalating your case for priority review right away.',
      'I understand your frustration. Let’s resolve this now — what exactly can I do for you?',
      'Thank you for your patience. I’m routing this to the relevant team with top priority.',
    ];
  } else if (isHappy) {
    sentiment = 'Happy';
    summary = 'Positive interaction. The customer is satisfied or thanking the team for a resolution.';
    suggestedReplies = [
      'Glad we could help! Reach out anytime.',
      'Thank you for the feedback — it means a lot to our team!',
      'Always happy to help. Have a great day!',
    ];
  } else {
    sentiment = 'Neutral';
    summary = 'Standard informational request with no strong emotional tone.';
    suggestedReplies = [
      'Got your question. Give me a moment to check the details.',
      'Thanks for reaching out. I’ll verify the information and get back to you.',
      'Noted. I’ll review your case and propose a solution.',
    ];
  }

  return { sentiment, summary, suggestedReplies };
}

export async function POST(req: NextRequest) {
  try {
    const { text } = (await req.json()) as { text?: string };

    if (!text || text.trim().length === 0) {
      return NextResponse.json({ error: 'The "text" parameter is required' }, { status: 400 });
    }

    await new Promise((resolve) => setTimeout(resolve, ANALYSIS_DELAY_MS));

    return NextResponse.json(classifySentiment(text));
  } catch {
    return NextResponse.json({ error: 'Internal analysis error' }, { status: 500 });
  }
}
