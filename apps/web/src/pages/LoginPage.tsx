import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../auth/context';
import { apiErrorMessage } from '../lib/api';
import { safeRedirect } from '../lib/routes';
import { AuthLayout } from '../components/AuthLayout';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const stateFrom = (location.state as { from?: string } | null)?.from;
  const nextQuery = searchParams.get('next');
  const from = safeRedirect(nextQuery ?? stateFrom);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}.`);
      navigate(from, { replace: true });
    } catch (loginError) {
      const message = apiErrorMessage(loginError);
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Your next great night starts here."
      subtitle="Sign in to discover upcoming gigs, reserve seats in seconds, and keep every ticket in one place."
    >
      <div className="rounded-3xl border border-white/10 bg-panel/70 p-7 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-acid">Sign in</p>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white">
          Good to see you
        </h2>
        <p className="mt-2 text-sm text-white/45">
          New here?{' '}
          <Link
            to={nextQuery ? `/register?next=${encodeURIComponent(from)}` : '/register'}
            state={stateFrom ? { from: stateFrom } : undefined}
            className="font-medium text-acid underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] text-white/45"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="h-12 w-full rounded-xl border border-white/12 bg-ink/70 px-4 text-sm text-white placeholder:text-white/25 focus:border-acid/60 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] text-white/45"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="h-12 w-full rounded-xl border border-white/12 bg-ink/70 px-4 pr-12 text-sm text-white placeholder:text-white/25 focus:border-acid/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-white/40 hover:bg-white/10 hover:text-white"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-rose-400/25 bg-rose-400/10 px-4 py-3 text-sm text-rose-200"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-acid font-semibold text-ink transition hover:bg-white disabled:cursor-wait disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="mt-7 border-t border-white/8 pt-5">
          <p className="text-center font-mono text-[10px] uppercase tracking-[0.2em] text-white/30">
            Reviewer shortcuts
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => fillDemo('admin@encore.dev', 'Admin@1234')}
              className="rounded-xl border border-white/10 px-3 py-2 text-left text-xs transition hover:border-acid/40 hover:bg-white/[0.03]"
            >
              <span className="block font-medium text-white">Admin demo</span>
              <span className="text-white/35">Full event management</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('demo@encore.dev', 'Demo@1234')}
              className="rounded-xl border border-white/10 px-3 py-2 text-left text-xs transition hover:border-acid/40 hover:bg-white/[0.03]"
            >
              <span className="block font-medium text-white">Member demo</span>
              <span className="text-white/35">Browse and book</span>
            </button>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}
