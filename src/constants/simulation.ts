
export const CUSTOMER_REPLY_DELAY = {
  min: 3000,
  max: 5000,
} as const;

export const CUSTOMER_AUTO_REPLIES: ReadonlyArray<string> = [
  'Thanks for the quick response! That makes sense.',
  'Okay, I understand. How long will this take to resolve?',
  'Appreciate the help. Is there anything you need from my side?',
  'That works for me. Please keep me posted on the progress.',
  'Got it, thank you. I will wait for the update.',
  'Hmm, I am still a bit confused. Could you clarify that part?',
  'Perfect, that solved my issue. Really appreciate it!',
  'Sounds good. Let me know once the fix is deployed.',
];

export const pickCustomerReply = (): string =>
  CUSTOMER_AUTO_REPLIES[Math.floor(Math.random() * CUSTOMER_AUTO_REPLIES.length)];

export const randomReplyDelay = (): number =>
  CUSTOMER_REPLY_DELAY.min +
  Math.floor(Math.random() * (CUSTOMER_REPLY_DELAY.max - CUSTOMER_REPLY_DELAY.min));
