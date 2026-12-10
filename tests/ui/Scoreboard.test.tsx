import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Scoreboard } from '@/components/Blackjack/Scoreboard';
import { hand } from '../helpers/cards';
import { scoreHand } from '@/utils/blackjack/score';

describe('Scoreboard', () => {
  it('shows both scores and the status message', () => {
    render(
      <Scoreboard
        playerScore={scoreHand(hand('10', '8'))}
        dealerScore={scoreHand(hand('9'))}
        status="Tu turno: pide carta o plántate."
      />,
    );

    expect(screen.getByText('18')).toBeInTheDocument();
    expect(screen.getByText('9')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/tu turno/i);
  });

  it('shows blackjack and bust badges', () => {
    render(
      <Scoreboard
        playerScore={scoreHand(hand('A', 'K'))}
        dealerScore={scoreHand(hand('K', 'Q', '5'))}
        status="Ronda terminada."
      />,
    );

    expect(screen.getByText('Blackjack')).toBeInTheDocument();
    expect(screen.getByText('Pasado')).toBeInTheDocument();
  });

  it('shows the soft badge for soft hands', () => {
    render(
      <Scoreboard
        playerScore={scoreHand(hand('A', '6'))}
        dealerScore={scoreHand(hand('A', '6'))}
        status="Tu turno."
      />,
    );

    expect(screen.getAllByText('Blanda')).toHaveLength(2);
  });
});
