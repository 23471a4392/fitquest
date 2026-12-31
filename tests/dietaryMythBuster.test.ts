// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  getAllDietaryMyths,
  getMythsByTopic,
  searchDietaryMyths,
} from '../src/coaching/dietaryMythBuster';

describe('Sports Nutrition Myth Buster Library', () => {
  it('stores 6 evidence-based myths with topic and keyword search', () => {
    expect(getAllDietaryMyths().length).toBe(6);
    expect(getMythsByTopic('protein').length).toBe(1);
    expect(searchDietaryMyths('hyponatremia')[0]?.id).toBe('myth_2');
    expect(searchDietaryMyths('fasted')[0]?.id).toBe('myth_5');
  });
});
