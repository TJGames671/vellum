import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7F6F2] dark:bg-[#141311] px-6">
          <div className="max-w-md w-full bg-white dark:bg-[#1E1C19] border border-[#E5E3DC] dark:border-[#2E2B26] rounded-2xl p-8 space-y-4">
            <h2 className="text-xl font-semibold text-[#1C1B18] dark:text-[#F2EFE9]">
              Something went wrong
            </h2>
            <p className="text-sm text-[#6E6B63] dark:text-[#9E9A90] leading-relaxed break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="px-4 py-2 text-sm font-medium rounded-xl bg-[#1F4E43] dark:bg-[#4FA892] text-white dark:text-[#111311] hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              Return to Studio
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
