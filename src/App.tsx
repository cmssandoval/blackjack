import { Spade } from 'lucide-react';

const App = () => {
  return (
    <main className="grid min-h-screen place-items-center bg-felt px-4 text-cream">
      <section className="w-full max-w-md rounded-3xl border border-cream/15 bg-felt-dark/80 p-8 text-center shadow-2xl shadow-black/30 backdrop-blur">
        <Spade aria-hidden="true" className="mx-auto mb-5 size-14 text-gold" />
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-gold">
          Migración en curso
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Blackjack</h1>
        <p className="mt-4 text-sm text-cream/70">React + TypeScript + Tailwind + Lucide</p>
      </section>
    </main>
  );
};

export default App;
