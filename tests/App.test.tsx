import { render, screen } from '@testing-library/react';
import App from '@/App.tsx';

describe('App', () => {
  it('renders the migration placeholder', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /blackjack/i })).toBeInTheDocument();
    expect(screen.getByText(/migración en curso/i)).toBeInTheDocument();
  });
});
