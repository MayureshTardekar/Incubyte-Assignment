import { useId, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Loader2, LogIn, Sparkles } from 'lucide-react';
import { AuthFooterLink } from '../components/AppShell';
import { AuthLayout } from '../components/AuthLayout';
import { RouteMeta } from '../components/RouteMeta';
import { useAuth } from '../auth/context';
import { apiErrorMessage } from '../lib/api';

export function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const emailId = useId();
  const passwordId = useId();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(role: 'user' | 'admin') {
    setError(null);
    if (role === 'admin') {
      setEmail('admin@encore.dev');
      setPassword('Admin@1234');
    } else {
      setEmail('demo@encore.dev');
      setPassword('Demo@1234');
    }
  }

  return (
    <>
      <RouteMeta title="Sign in · Encore" />
      <AuthLayout
        eyebrow="Box office window"
        title="The box office is open."
        subtitle="Sign in to browse live seat inventory, reserve passes, or open the event control room."
        footer={<AuthFooterLink prompt="New to Encore?" to="/register" label="Create an account" />}
      >
        <div className="mb-5 rounded-xl border border-dashed border-line-strong bg-paper p-3.5">
          <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
            <Sparkles className="h-3.5 w-3.5 text-accent-ink" />
            Quick reviewer access
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('user')}
              className="min-h-[40px] rounded-lg border border-line-strong bg-surface px-3 py-2 text-left transition hover:bg-surface-2"
            >
              <span className="block text-xs font-semibold text-ink">Member demo</span>
              <span className="block truncate font-mono text-[11px] text-muted">demo@encore.dev</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin')}
              className="min-h-[40px] rounded-lg border border-line-strong bg-surface px-3 py-2 text-left transition hover:bg-surface-2"
            >
              <span className="block text-xs font-semibold text-ink">Admin demo</span>
              <span className="block truncate font-mono text-[11px] text-muted">admin@encore.dev</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor={emailId}
              className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-soft"
            >
              Email
            </label>
            <input
              id={emailId}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper px-3.5 text-base text-ink placeholder:text-muted focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor={passwordId}
              className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-soft"
            >
              Password
            </label>
            <div className="relative">
              <input
                id={passwordId}
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper pl-3.5 pr-12 text-base text-ink placeholder:text-muted focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-md text-muted transition hover:text-ink"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 text-base font-semibold text-surface transition hover:bg-accent-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                Sign in
              </>
            )}
          </button>
        </form>
      </AuthLayout>
    </>
  );
}
