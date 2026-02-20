import { describe, it, expect } from 'vitest';
import { expandSymmetry } from '../movement-rules.ts';

describe('expandSymmetry', () => {
  it('none returns single vector', () => {
    const result = expandSymmetry({ dRow: 1, dCol: 0 }, 'none');
    expect(result).toEqual([{ dRow: 1, dCol: 0 }]);
  });

  it('mirror-col mirrors across column axis', () => {
    const result = expandSymmetry({ dRow: 1, dCol: 1 }, 'mirror-col');
    expect(result).toHaveLength(2);
    expect(result).toContainEqual({ dRow: 1, dCol: 1 });
    expect(result).toContainEqual({ dRow: 1, dCol: -1 });
  });

  it('mirror-col deduplicates when dCol is 0', () => {
    const result = expandSymmetry({ dRow: 1, dCol: 0 }, 'mirror-col');
    expect(result).toHaveLength(1);
  });

  it('mirror-row mirrors across row axis', () => {
    const result = expandSymmetry({ dRow: 1, dCol: 1 }, 'mirror-row');
    expect(result).toHaveLength(2);
    expect(result).toContainEqual({ dRow: 1, dCol: 1 });
    expect(result).toContainEqual({ dRow: -1, dCol: 1 });
  });

  it('mirror-both produces 4 directions', () => {
    const result = expandSymmetry({ dRow: 1, dCol: 1 }, 'mirror-both');
    expect(result).toHaveLength(4);
    expect(result).toContainEqual({ dRow: 1, dCol: 1 });
    expect(result).toContainEqual({ dRow: 1, dCol: -1 });
    expect(result).toContainEqual({ dRow: -1, dCol: 1 });
    expect(result).toContainEqual({ dRow: -1, dCol: -1 });
  });

  it('full produces 8 directions for knight-like vector', () => {
    const result = expandSymmetry({ dRow: 2, dCol: 1 }, 'full');
    expect(result).toHaveLength(8);
    expect(result).toContainEqual({ dRow: 2, dCol: 1 });
    expect(result).toContainEqual({ dRow: 2, dCol: -1 });
    expect(result).toContainEqual({ dRow: -2, dCol: 1 });
    expect(result).toContainEqual({ dRow: -2, dCol: -1 });
    expect(result).toContainEqual({ dRow: 1, dCol: 2 });
    expect(result).toContainEqual({ dRow: 1, dCol: -2 });
    expect(result).toContainEqual({ dRow: -1, dCol: 2 });
    expect(result).toContainEqual({ dRow: -1, dCol: -2 });
  });

  it('full deduplicates for diagonal vector', () => {
    const result = expandSymmetry({ dRow: 1, dCol: 1 }, 'full');
    // (1,1), (1,-1), (-1,1), (-1,-1) - the swapped versions are the same
    expect(result).toHaveLength(4);
  });
});
