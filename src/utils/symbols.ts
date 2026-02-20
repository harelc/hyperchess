// Standard chess symbols
const standardSymbols: Record<string, string> = {
  king: '♚',
  queen: '♛',
  rook: '♜',
  bishop: '♝',
  knight: '♞',
  pawn: '♟',
};

// Symbol categories for the picker
export const symbolCategories: { label: string; symbols: string[] }[] = [
  {
    label: 'Chess',
    symbols: ['♚', '♛', '♜', '♝', '♞', '♟', '♔', '♕', '♖', '♗', '♘', '♙'],
  },
  {
    label: 'Geometric',
    symbols: ['◆', '◇', '▲', '△', '▼', '▽', '●', '○', '■', '□', '◈', '◉', '◎', '◌', '◍', '◐', '◑', '◒', '◓'],
  },
  {
    label: 'Stars & Arrows',
    symbols: ['★', '☆', '✦', '✧', '✪', '✫', '✬', '✭', '✮', '✯', '⟐', '⟡', '↑', '↗', '→', '↘', '↓', '↙', '←', '↖'],
  },
  {
    label: 'Symbols',
    symbols: ['⚔', '⚡', '☄', '⚑', '⚐', '⛊', '☠', '⚓', '⚒', '☀', '☁', '☂', '☃', '⚘', '❖', '⟠', '⟟', '⬡', '⬢', '⬟'],
  },
  {
    label: 'Animals & Nature',
    symbols: ['🐉', '🦅', '🐺', '🦁', '🐻', '🦊', '🐍', '🦇', '🏇', '🐎'],
  },
  {
    label: 'Objects',
    symbols: ['⚔️', '🗡️', '🛡️', '🏰', '👑', '💎', '🔥', '⚡', '🌙', '☀️', '🏹', '⛏️', '🔱', '🎯'],
  },
];

export const allPickerSymbols = symbolCategories.flatMap((c) => c.symbols);

export function getPieceSymbol(typeId: string): string {
  return standardSymbols[typeId] ?? '◆';
}

export function getNextCustomSymbol(existingSymbols: string[]): string {
  const used = new Set(existingSymbols);
  // Pick from geometric first, then stars, etc.
  for (const category of symbolCategories) {
    for (const sym of category.symbols) {
      if (!used.has(sym)) return sym;
    }
  }
  return '◆';
}
