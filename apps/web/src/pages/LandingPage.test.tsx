import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LandingPage } from './LandingPage';

describe('LandingPage', () => {
  it('renders editorial hero copy, public CTAs, and category links pointing to protected /events', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <LandingPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: /your seat at the best nights in town/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /find your next night out/i })).toHaveAttribute(
      'href',
      '/login',
    );
    expect(screen.getAllByRole('link', { name: /sign in/i })[0]).toHaveAttribute('href', '/login');
    expect(screen.getAllByRole('link', { name: /create account/i })[0]).toHaveAttribute(
      'href',
      '/register',
    );

    const musicCard = screen.getByRole('link', { name: /live music/i });
    expect(musicCard).toHaveAttribute(
      'href',
      '/login?next=%2Fevents%3Fcategory%3Dmusic',
    );

    // Honest content gate: no fake booking counts or ungrounded city promises
    expect(document.body.textContent).toMatch(/Mumbai/i);
    expect(document.body.textContent).toMatch(/Goa/i);
    expect(document.body.textContent).not.toMatch(/10,000\+|as seen in|only 2 seats left/i);
  });
});
