import type { MoveVector, MovementRule, SymmetryMode } from '../types/index.ts';

/**
 * Expand a single vector according to its symmetry mode into all equivalent vectors.
 *
 * - none: just the vector as-is
 * - mirror-col: reflect across column axis (negate dCol)
 * - mirror-row: reflect across row axis (negate dRow)
 * - mirror-both: reflect across both axes
 * - full: all 8 rotations/reflections (for knight-like moves)
 */
export function expandSymmetry(vector: MoveVector, symmetry: SymmetryMode): MoveVector[] {
  const { dRow, dCol } = vector;

  switch (symmetry) {
    case 'none':
      return [{ dRow, dCol }];

    case 'mirror-col':
      return dedup([
        { dRow, dCol },
        { dRow, dCol: -dCol },
      ]);

    case 'mirror-row':
      return dedup([
        { dRow, dCol },
        { dRow: -dRow, dCol },
      ]);

    case 'mirror-both':
      return dedup([
        { dRow, dCol },
        { dRow, dCol: -dCol },
        { dRow: -dRow, dCol },
        { dRow: -dRow, dCol: -dCol },
      ]);

    case 'full':
      return dedup([
        { dRow, dCol },
        { dRow, dCol: -dCol },
        { dRow: -dRow, dCol },
        { dRow: -dRow, dCol: -dCol },
        { dRow: dCol, dCol: dRow },
        { dRow: dCol, dCol: -dRow },
        { dRow: -dCol, dCol: dRow },
        { dRow: -dCol, dCol: -dRow },
      ]);
  }
}

function dedup(vectors: MoveVector[]): MoveVector[] {
  const seen = new Set<string>();
  return vectors.filter((v) => {
    const key = `${v.dRow},${v.dCol}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Expand a movement rule into all its concrete vectors, accounting for symmetry
 * and direction filtering.
 *
 * "forward" for white = positive dRow (toward higher rows = black's side)
 * "forward" for black = negative dRow (toward lower rows = white's side)
 */
export function expandRule(rule: MovementRule, colorIsWhite: boolean): { vectors: MoveVector[]; rule: MovementRule } {
  let vectors = expandSymmetry(rule.vector, rule.symmetry);

  // For black pieces, flip the row direction so "forward" means toward white's side
  if (!colorIsWhite && rule.direction !== 'any') {
    vectors = vectors.map((v) => ({ dRow: -v.dRow, dCol: v.dCol }));
  }

  return { vectors, rule };
}
