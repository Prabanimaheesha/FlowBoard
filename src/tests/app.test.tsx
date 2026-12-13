import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

describe('FlowBoard App integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('pre-loads sample sprint tasks and supports filtering & creating an issue', () => {
    render(<App />);

    expect(screen.getByText('FlowBoard')).toBeInTheDocument();
    expect(screen.getByText('FB-101')).toBeInTheDocument();
    expect(screen.getByText('FB-104')).toBeInTheDocument();

    // Filter using Bugs Only toggle
    const bugsOnlyBtn = screen.getByRole('button', { name: /bugs only/i });
    fireEvent.click(bugsOnlyBtn);
    expect(screen.queryByText('FB-101')).not.toBeInTheDocument();
    expect(screen.getByText('FB-104')).toBeInTheDocument();

    // Reset filter
    fireEvent.click(screen.getByRole('button', { name: /^reset$/i }));
    expect(screen.getByText('FB-101')).toBeInTheDocument();

    // Create new issue via "+ New Issue" modal
    fireEvent.click(screen.getByRole('button', { name: /new issue/i }));
    const titleInput = screen.getByLabelText(/^title$/i);
    fireEvent.change(titleInput, {
      target: { value: 'Verify zero-downtime deployment smoke test' },
    });
    fireEvent.click(screen.getByRole('button', { name: /create issue/i }));

    expect(
      screen.getByText('Verify zero-downtime deployment smoke test')
    ).toBeInTheDocument();
  });

  it('supports editing acceptance criteria, toggling theme, clearing board, and restoring sample sprint', () => {
    render(<App />);

    // Open FB-101 modal and add an acceptance criterion
    fireEvent.click(
      screen.getByRole('button', {
        name: /FB-101: Implement OAuth2 PKCE refresh token rotation/i,
      })
    );
    const acInput = screen.getByPlaceholderText(/add acceptance criterion/i);
    fireEvent.change(acInput, { target: { value: 'Verify audit trail payload' } });
    fireEvent.click(screen.getByRole('button', { name: /^add$/i }));
    expect(screen.getByText('Verify audit trail payload')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    // Toggle theme dark -> light
    const themeBtn = screen.getByRole('button', { name: /switch to light mode/i });
    fireEvent.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    // Clear board with confirmation
    fireEvent.click(screen.getByRole('button', { name: /clear board/i }));
    fireEvent.click(screen.getByRole('button', { name: /^yes$/i }));
    expect(screen.queryByText('FB-101')).not.toBeInTheDocument();

    // Restore sample sprint
    fireEvent.click(screen.getByRole('button', { name: /load sample sprint/i }));
    expect(screen.getByText('FB-101')).toBeInTheDocument();
  });
});
