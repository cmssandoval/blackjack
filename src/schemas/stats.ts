export interface Stats {
  readonly roundsPlayed: number;
  readonly wins: number;
  readonly losses: number;
  readonly pushes: number;
  readonly currentStreak: number;
  readonly bestStreak: number;
  readonly playerBlackjacks: number;
  readonly playerBusts: number;
  readonly dealerBusts: number;
}

export const EMPTY_STATS: Stats = Object.freeze({
  roundsPlayed: 0,
  wins: 0,
  losses: 0,
  pushes: 0,
  currentStreak: 0,
  bestStreak: 0,
  playerBlackjacks: 0,
  playerBusts: 0,
  dealerBusts: 0,
});

const STATS_KEYS = [
  'roundsPlayed',
  'wins',
  'losses',
  'pushes',
  'currentStreak',
  'bestStreak',
  'playerBlackjacks',
  'playerBusts',
  'dealerBusts',
] as const satisfies readonly (keyof Stats)[];

const isNonNegativeInteger = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;

/**
 * Valida en runtime los datos de `localStorage`. Además de los tipos,
 * exige coherencia básica para descartar datos manipulados o de otra versión.
 */
export const isStats = (value: unknown): value is Stats => {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  if (!STATS_KEYS.every((key) => isNonNegativeInteger(candidate[key]))) {
    return false;
  }

  const stats = value as Stats;

  return (
    stats.wins + stats.losses + stats.pushes === stats.roundsPlayed &&
    stats.currentStreak <= stats.bestStreak
  );
};

/** Devuelve las estadísticas si son válidas; si no, un estado vacío. */
export const parseStats = (value: unknown): Stats =>
  isStats(value) ? value : EMPTY_STATS;
