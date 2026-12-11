import { useEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';

const CONFIRMATION = 'REINICIAR';

interface ResetStatsDialogProps {
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

export const ResetStatsDialog = ({
  onCancel,
  onConfirm,
}: ResetStatsDialogProps) => {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const canConfirm = value === CONFIRMATION;

  useEffect(() => {
    inputRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reset-stats-title"
        aria-describedby="reset-stats-description"
        className="w-full max-w-sm rounded-3xl border border-cream/15 bg-felt-dark p-6 shadow-2xl shadow-black/60 sm:p-8"
      >
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-danger/20 text-red-300">
            <Trash2 aria-hidden="true" className="size-5" />
          </span>
          <h2 id="reset-stats-title" className="text-xl font-bold text-cream">
            Reiniciar estadísticas
          </h2>
        </div>

        <p id="reset-stats-description" className="mt-4 text-sm text-cream/70">
          Se borrarán todas las estadísticas guardadas. Escribe{' '}
          <strong className="text-cream">REINICIAR</strong> para confirmar.
        </p>

        <label
          htmlFor="reset-confirmation"
          className="mt-4 block text-xs font-semibold uppercase tracking-wider text-cream/60"
        >
          Escribe REINICIAR para confirmar
        </label>
        <input
          ref={inputRef}
          id="reset-confirmation"
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          autoComplete="off"
          spellCheck={false}
          className="mt-2 w-full rounded-xl border border-cream/20 bg-felt-dark/60 px-3 py-2 text-sm text-cream placeholder:text-cream/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        />

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-cream/20 px-4 py-2 text-sm font-semibold text-cream/80 transition hover:bg-cream/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={!canConfirm}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-danger px-4 py-2 text-sm font-semibold text-white transition hover:bg-danger/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-40"
          >
            Borrar estadísticas
          </button>
        </div>
      </div>
    </div>
  );
};
