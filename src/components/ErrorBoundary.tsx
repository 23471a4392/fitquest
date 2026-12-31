import React from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

export interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
  onError?: (error: Error, info: React.ErrorInfo) => void;
  onResetHome?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected rendering error',
    };
  }

  public override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    this.props.onError?.(error, info);
  }

  private readonly handleRetry = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  public override render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        role="alert"
        aria-live="assertive"
        className="max-w-lg mx-auto my-12 p-6 rounded-2xl bg-slate-900 border border-rose-500/40 text-slate-100 shadow-xl space-y-4"
      >
        <div className="flex items-center gap-3 text-rose-400">
          <AlertTriangle size={24} aria-hidden="true" />
          <h2 className="text-lg font-bold">
            {this.props.fallbackTitle ?? 'Something went wrong'}
          </h2>
        </div>

        <p className="text-sm text-slate-300">
          FitQuest caught an unexpected interface error and kept your saved progress safe.
        </p>

        <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-rose-300 overflow-x-auto whitespace-pre-wrap">
          {this.state.errorMessage}
        </pre>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={this.handleRetry}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-lime-500 hover:bg-lime-400 text-slate-950 font-bold text-sm transition"
          >
            <RotateCcw size={16} aria-hidden="true" />
            <span>Try Again</span>
          </button>

          {this.props.onResetHome && (
            <button
              type="button"
              onClick={() => {
                this.handleRetry();
                this.props.onResetHome?.();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-sm border border-slate-700 transition"
            >
              <Home size={16} aria-hidden="true" />
              <span>Go Home</span>
            </button>
          )}
        </div>
      </div>
    );
  }
}
