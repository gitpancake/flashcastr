"use client";

import React, { Component, ReactNode } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="flex flex-col items-center justify-center min-h-[200px] p-4 bg-surface border border-danger">
          <div className="text-center">
            <h2 className="text-danger font-pixel text-lg mb-2">
              {'>>> SYSTEM ERROR <<<'}
            </h2>
            <p className="text-muted text-sm mb-4">
              Something went wrong. Please refresh to continue.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-4 py-2 bg-transparent border border-danger text-danger font-pixel text-xs hover:bg-danger hover:text-background transition-colors"
            >
              RESTART
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}