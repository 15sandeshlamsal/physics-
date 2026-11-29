import test from 'node:test';
import assert from 'node:assert';
import { computeStats, INITIAL_FEEDBACK } from './feedback';
import { FeedbackItem } from '../types/feedback';

test('computeStats correctly calculates average rating and star distribution', () => {
  const items: FeedbackItem[] = [
    {
      id: '1',
      name: 'Alice',
      rating: 5,
      category: 'general',
      comment: 'Great',
      createdAt: new Date().toISOString(),
      likes: 0,
    },
    {
      id: '2',
      name: 'Bob',
      rating: 4,
      category: 'visuals',
      comment: 'Nice',
      createdAt: new Date().toISOString(),
      likes: 1,
    },
    {
      id: '3',
      name: 'Charlie',
      rating: 5,
      category: 'amu-calculator',
      comment: 'Loved AMU',
      createdAt: new Date().toISOString(),
      likes: 2,
    },
  ];

  const stats = computeStats(items);
  assert.strictEqual(stats.totalRatings, 3);
  assert.strictEqual(stats.averageRating, 4.7); // (5+4+5)/3 = 4.666 -> 4.7
  assert.strictEqual(stats.distribution[5], 2);
  assert.strictEqual(stats.distribution[4], 1);
  assert.strictEqual(stats.distribution[3], 0);
});

test('computeStats handles empty list gracefully', () => {
  const stats = computeStats([]);
  assert.strictEqual(stats.totalRatings, 0);
  assert.strictEqual(stats.averageRating, 5.0);
  assert.strictEqual(stats.distribution[5], 0);
});

test('INITIAL_FEEDBACK provides well-structured default reviews', () => {
  assert.ok(INITIAL_FEEDBACK.length >= 3);
  const stats = computeStats(INITIAL_FEEDBACK);
  assert.ok(stats.averageRating >= 4.5);
  for (const item of INITIAL_FEEDBACK) {
    assert.ok(item.rating >= 1 && item.rating <= 5);
    assert.ok(item.comment.length > 10);
  }
});
