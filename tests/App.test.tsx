import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '@/App';

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the table with stats and deals a real round', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /blackjack/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: /estadísticas/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/pulsa nuevo juego/i);

    fireEvent.click(
      screen.getAllByRole('button', { name: /nuevo juego/i })[0],
    );

    expect(screen.getByRole('status')).not.toHaveTextContent(
      /pulsa nuevo juego/i,
    );
    expect(screen.getAllByRole('img').length).toBeGreaterThanOrEqual(4);
    expect(
      screen.getAllByRole('button', { name: /nuevo juego/i })[0],
    ).toBeEnabled();
  });
});
