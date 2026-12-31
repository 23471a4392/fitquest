import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from '../src/components/ErrorBoundary';

const Crasher: React.FC<{ shouldThrow: boolean }> = ({ shouldThrow }) => {
  if (shouldThrow) {
    throw new Error('Simulated widget failure');
  }
  return <div>Recovered safely</div>;
};

describe('ErrorBoundary', () => {
  it('catches render errors, calls telemetry callback, and recovers on Retry/Home', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onError = vi.fn();
    const onResetHome = vi.fn();

    const { rerender } = render(
      <ErrorBoundary fallbackTitle="Dashboard crashed" onError={onError} onResetHome={onResetHome}>
        <Crasher shouldThrow />
      </ErrorBoundary>
    );

    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.getByText('Dashboard crashed')).toBeTruthy();
    expect(screen.getByText(/Simulated widget failure/)).toBeTruthy();
    expect(onError).toHaveBeenCalledTimes(1);

    rerender(
      <ErrorBoundary fallbackTitle="Dashboard crashed" onError={onError} onResetHome={onResetHome}>
        <Crasher shouldThrow={false} />
      </ErrorBoundary>
    );

    fireEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(screen.getByText('Recovered safely')).toBeTruthy();

    rerender(
      <ErrorBoundary fallbackTitle="Dashboard crashed" onError={onError} onResetHome={onResetHome}>
        <Crasher shouldThrow />
      </ErrorBoundary>
    );
    fireEvent.click(screen.getByRole('button', { name: /go home/i }));
    expect(onResetHome).toHaveBeenCalledTimes(1);

    consoleSpy.mockRestore();
  });
});
