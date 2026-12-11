import { useCallback, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useGame } from '@/contexts/GameContext';
import { ResetStatsDialog } from './ResetStatsDialog';

interface StatItem {
  readonly label: string;
  readonly value: string | number;
}

export const StatsPanel = () => {
  const { stats, resetStats } = useGame();
  const [resetOpen, setResetOpen] = useState(false);

  const closeReset = useCallback(() => setResetOpen(false), []);

  const confirmReset = useCallback(() => {
    resetStats();
    setResetOpen(false);
  }, [resetStats]);

  const winRate =
    stats.roundsPlayed === 0
      ? '0%'
      : `${Math.round((stats.wins / stats.roundsPlayed) * 100)}%`;

  const items: readonly StatItem[] = [
    { label: 'Rondas', value: stats.roundsPlayed },
    { label: 'Victorias', value: stats.wins },
    { label: 'Derrotas', value: stats.losses },
    { label: 'Empates', value: stats.pushes },
    { label: '% de victorias', value: winRate },
    { label: 'Racha actual', value: stats.currentStreak },
    { label: 'Mejor racha', value: stats.bestStreak },
    { label: 'Blackjacks', value: stats.playerBlackjacks },
    { label: 'Pasadas', value: stats.playerBusts },
    { label: 'Banca pasada', value: stats.dealerBusts },
  ];

  return (
    <section
      aria-labelledby="stats-title"
      className="w-full max-w-3xl rounded-3xl border border-cream/10 bg-felt-dark/40 p-4 shadow-xl shadow-black/30 backdrop-blur-sm sm:p-6"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="stats-title" className="text-lg font-bold text-cream">
            Estadísticas
          </h2>
          <p className="text-xs text-cream/50">
            Solo rondas terminadas; se guardan en este navegador.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-danger/40 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-red-300 transition hover:bg-danger/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <Trash2 aria-hidden="true" className="size-3.5" />
          Reiniciar estadísticas
        </button>
      </header>

      <dl className="mt-4 grid grid-cols-2 gap-2">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-cream/10 bg-felt/50 px-3 py-2 text-center"
          >
            <dt className="text-[0.6rem] font-semibold uppercase tracking-wider text-cream/50">
              {item.label}
            </dt>
            <dd className="mt-1 text-xl font-bold tabular-nums text-cream">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>

      {resetOpen && (
        <ResetStatsDialog onCancel={closeReset} onConfirm={confirmReset} />
      )}
    </section>
  );
};
