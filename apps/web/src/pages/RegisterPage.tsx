import { useId, useState, type FormEvent } from 'react';
import { Loader2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { AuthFooterLink } from '../components/AppShell';
import { AuthLayout } from '../components/AuthLayout';
import { RouteMeta } from '../components/RouteMeta';
import { useAuth } from '../auth/context';
import { apiErrorMessage } from '../lib/api';

export function RegisterPage() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const confirmId = useId();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
      toast.success('Welcome to Encore.');
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <RouteMeta title="Create account · Encore" />
      <AuthLayout
        eyebrow="Join Encore"
        title="Claim your box office pass."
        subtitle="Create a free account to discover upcoming shows and manage your bookings cleanly."
        footer={<AuthFooterLink prompt="Already have an account?" to="/login" label="Sign in" />}
      >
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
              htmlFor={nameId}
              className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-soft"
            >
              Full name
            </label>
            <input
              id={nameId}
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Mehta"
              className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper px-3.5 text-base text-ink placeholder:text-muted focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
            />
          </div>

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
            <input
              id={passwordId}
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper px-3.5 text-base text-ink placeholder:text-muted focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor={confirmId}
              className="mb-1.5 block font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-soft"
            >
              Confirm password
            </label>
            <input
              id={confirmId}
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Re-enter your password"
              className="min-h-[44px] w-full rounded-lg border border-line-strong bg-paper px-3.5 text-base text-ink placeholder:text-muted focus:border-ink focus:bg-surface focus:outline-none sm:text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 text-base font-semibold text-surface transition hover:bg-accent-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Create account
              </>
            )}
          </button>
        </form>
      </AuthLayout>
    </>
  );
}
