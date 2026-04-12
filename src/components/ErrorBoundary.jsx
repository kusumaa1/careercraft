import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-[#020617] px-6 text-slate-900 dark:text-white">
          <div className="text-center">
            <h1 className="text-4xl font-semibold tracking-tight">
              Something went wrong
            </h1>
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
              An unexpected error occurred. Please refresh the page.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-teal-500 dark:bg-white px-6 py-3 text-sm font-medium text-white dark:text-black transition hover:bg-teal-600 dark:hover:bg-slate-100"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
