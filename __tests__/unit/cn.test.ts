import { describe, it, expect } from 'vitest';

import { cn } from '@/utils/cn';

describe('cn', () => {
  it('returns an empty string when called with no arguments', () => {
    expect(cn()).toBe('');
  });

  it('joins string classes separated by space', () => {
    expect(cn('flex', 'items-center')).toBe('flex items-center');
  });

  it('skips falsy values (false, undefined, null, empty string)', () => {
    expect(cn('base', false && 'hidden', undefined, null, '')).toBe('base');
  });

  it('resolves conditional objects', () => {
    expect(cn('base', { active: true, disabled: false })).toBe('base active');
  });

  it('resolves tailwind conflicts via tailwind-merge', () => {
    expect(cn('px-4 py-2', 'px-2')).toBe('py-2 px-2');
  });

  it('handles nested arrays', () => {
    expect(cn('root', ['flex', ['items-center', 'justify-between']])).toBe(
      'root flex items-center justify-between'
    );
  });

  it('handles mixed arguments (strings, objects, arrays)', () => {
    expect(cn('base', { highlight: true, muted: false }, ['items-center', { 'justify-between': true }])).toBe(
      'base highlight items-center justify-between'
    );
  });
});