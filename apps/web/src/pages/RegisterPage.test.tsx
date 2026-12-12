import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RegisterPage } from './RegisterPage';

const { registerMock, toastSuccessMock, toastErrorMock } = vi.hoisted(() => ({
  registerMock: vi.fn(),
  toastSuccessMock: vi.fn(),
  toastErrorMock: vi.fn(),
}));

vi.mock('../auth/context', () => ({
  useAuth: () => ({ register: registerMock }),
}));

vi.mock('sonner', () => ({
  toast: {
    success: toastSuccessMock,
    error: toastErrorMock,
  },
}));

function renderRegister() {
  return render(
    <MemoryRouter initialEntries={['/register']}>
      <RegisterPage />
    </MemoryRouter>,
  );
}

describe('RegisterPage', () => {
  beforeEach(() => {
    registerMock.mockReset();
    toastSuccessMock.mockReset();
    toastErrorMock.mockReset();
  });

  it('validates name, email, password length, and password confirmation', async () => {
    renderRegister();

    await userEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter your full name.');

    await userEvent.type(screen.getByLabelText('Full name'), 'Mayuresh');
    await userEvent.type(screen.getByLabelText('Email'), 'bad-email');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email address.');

    await userEvent.clear(screen.getByLabelText('Email'));
    await userEvent.type(screen.getByLabelText('Email'), 'mayu@example.com');
    await userEvent.type(screen.getByLabelText('Password', { exact: true }), 'short');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(screen.getByRole('alert')).toHaveTextContent('Password must be at least 8 characters.');

    await userEvent.clear(screen.getByLabelText('Password', { exact: true }));
    await userEvent.type(screen.getByLabelText('Password', { exact: true }), 'Passw0rd!');
    await userEvent.type(screen.getByLabelText('Confirm password'), 'Mismatch1');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(screen.getByRole('alert')).toHaveTextContent('Passwords do not match.');
    expect(registerMock).not.toHaveBeenCalled();
  });

  it('submits valid details and surfaces duplicate-account errors', async () => {
    registerMock.mockRejectedValueOnce(new Error('An account with that email already exists.'));
    renderRegister();

    await userEvent.type(screen.getByLabelText('Full name'), 'Mayuresh');
    await userEvent.type(screen.getByLabelText('Email'), 'mayu@example.com');
    await userEvent.type(screen.getByLabelText('Password', { exact: true }), 'Passw0rd!');
    await userEvent.type(screen.getByLabelText('Confirm password'), 'Passw0rd!');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(registerMock).toHaveBeenCalledWith('Mayuresh', 'mayu@example.com', 'Passw0rd!');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'An account with that email already exists.',
    );
  });
});
