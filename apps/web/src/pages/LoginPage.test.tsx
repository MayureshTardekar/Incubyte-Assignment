import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginPage } from './LoginPage';

const { loginMock } = vi.hoisted(() => ({ loginMock: vi.fn() }));

vi.mock('../auth/context', () => ({
  useAuth: () => ({ login: loginMock }),
}));

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <LoginPage />
    </MemoryRouter>,
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    loginMock.mockReset();
  });

  it('validates that both fields are present', async () => {
    renderLogin();

    await userEvent.click(screen.getByRole('button', { name: /^sign in$/i }));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter your email and password.');
    expect(loginMock).not.toHaveBeenCalled();
  });

  it('submits the credentials and shows the server error on failure', async () => {
    loginMock.mockRejectedValue(new Error('Invalid email or password.'));
    renderLogin();

    await userEvent.type(screen.getByLabelText('Email'), 'mayu@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong-password');
    await userEvent.click(screen.getByRole('button', { name: /^sign in$/i }));

    expect(loginMock).toHaveBeenCalledWith('mayu@example.com', 'wrong-password');
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');
  });

  it('fills the reviewer demo credentials with one click', async () => {
    renderLogin();

    await userEvent.click(screen.getByRole('button', { name: /admin demo/i }));

    expect(screen.getByLabelText('Email')).toHaveValue('admin@encore.dev');
    expect(screen.getByLabelText('Password')).toHaveValue('Admin@1234');
  });
});
