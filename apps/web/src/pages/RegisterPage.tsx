import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../auth/context';
import { apiErrorMessage } from '../lib/api';
import { safeRedirect } from '../lib/routes';
import { AuthLayout } from '../components/AuthLayout';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const stateFrom = (location.state as { from?: string } | null)?.from;
  const nextQuery = searchParams.get('next');
  const destination = safeRedirect(nextQuery ?? stateFrom);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register(name.trim(), email.trim(), password);
      toast.success(`Welcome to Encore, ${user.name.split(' ')[0]}.`);
      navigate(destination, { replace: true });
    } catch (registerError) {
      const message = apiErrorMessage(registerError);
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Join Encore"
      title="Good nights begin with a good seat."
      subtitle="Create a free account to book tickets, track your plans, and never miss a show again."
    >
      <div className="rounded-3xl border border-white/10 bg-panel/70 p-7 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-acid">Create account</p>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white">
          Make it official
        </h2>
        <p className="mt-2 text-sm text-white/45">
          Already have an account?{' '}
          <Link
            to={nextQuery ? `/login?next=${encodeURIComponent(destination)}` : '/login'}
            state={stateFrom ? { from: stateFrom } : undefined}
            className="font-medium text-acid underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          <div>
            <label
              htmlFor="register-name"
              className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] text-white/45"
            >
              Full name
            </label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Mayuresh Tardekar"
              className="h-12 w-full rounded-xl border border-white/12 bg-ink/70 px-4 text-sm text-white placeholder:text-white/25 focus:border-acid/60 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] text-white/45"
            >
              Email
            </label>
            <input
              id="register-email"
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
              htmlFor="register-password"
              className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] text-white/45"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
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

          <div>
            <label
              htmlFor="register-confirm-password"
              className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] text-white/45"
            >
              Confirm password
            </label>
            <input
              id="register-confirm-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Repeat your password"
              className="h-12 w-full rounded-xl border border-white/12 bg-ink/70 px-4 text-sm text-white placeholder:text-white/25 focus:border-acid/60 focus:outline-none"
            />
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
            <UserPlus className="h-4 w-4" />
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>
      </div>
    </AuthLayout>
  );
}
