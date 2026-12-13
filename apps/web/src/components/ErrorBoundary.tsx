import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error details intentionally withheld from rendered UI.
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="grid min-h-screen place-items-center bg-paper px-5 py-16 text-ink">
        <div
          role="alert"
          className="w-full max-w-md rounded-2xl border border-line-strong bg-surface p-8 text-center box-office-shadow-lg"
        >
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-ink">
            Box office notice
          </p>
          <h1 className="mt-3 font-display text-2xl font-semibold text-ink">
            Something went wrong
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            We hit an unexpected display issue while loading this page. Your session and bookings
            remain safe.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-base font-semibold text-surface transition hover:bg-accent-ink"
          >
            <RefreshCw className="h-4 w-4" />
            Reload page
          </button>
        </div>
      </div>
    );
  }
}
