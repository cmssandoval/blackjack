import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PlayingCard } from '@/components/Blackjack/PlayingCard';
import { card } from '../helpers/cards';

describe('PlayingCard', () => {
  it('renders a face-up card with a Spanish accessible name', () => {
    render(<PlayingCard card={card('A', 'S')} />);

    const image = screen.getByRole('img', { name: 'As de espadas' });

    expect(image).toHaveAttribute('src', expect.stringContaining('cartas/AS.png'));
  });

  it('renders the back when hidden', () => {
    render(<PlayingCard card={card('A', 'S')} hidden />);

    const image = screen.getByRole('img', { name: 'Carta oculta de la banca' });

    expect(image).toHaveAttribute(
      'src',
      expect.stringContaining('cartas/red_back.png'),
    );
  });

  it('labels face cards in Spanish', () => {
    render(
      <>
        <PlayingCard card={card('J', 'H')} />
        <PlayingCard card={card('Q', 'D')} />
        <PlayingCard card={card('K', 'C')} />
        <PlayingCard card={card('10', 'S')} />
      </>,
    );

    expect(screen.getByRole('img', { name: 'Jota de corazones' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Reina de diamantes' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Rey de tréboles' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '10 de espadas' })).toBeInTheDocument();
  });
});
