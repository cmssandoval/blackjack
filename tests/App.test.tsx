import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '@/App';

describe('App', () => {
  it('renders the table and deals a real round', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /blackjack/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/pulsa nuevo juego/i);

    fireEvent.click(screen.getByRole('button', { name: /nuevo juego/i }));

    expect(screen.getByRole('status')).not.toHaveTextContent(
      /pulsa nuevo juego/i,
    );
    expect(screen.getAllByRole('img').length).toBeGreaterThanOrEqual(4);
    expect(screen.getByRole('button', { name: /nuevo juego/i })).toBeEnabled();
  });
});
