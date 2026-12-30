import { AlertTriangle, RefreshCw, RotateCcw } from "lucide-react";
import { Component } from "react";

/**
 * Route-level error boundary providing safe retry and controlled reload UI
 * when a lazy chunk download or page render fails.
 */
export default class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null });
    }
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error("RouteErrorBoundary caught:", error, info);
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  handleReload = () => {
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        role="alert"
        className="min-h-[360px] w-full flex items-center justify-center p-6 font-bengali"
      >
        <div className="max-w-md w-full rounded-2xl border border-rose-200 bg-white p-6 text-center space-y-4 shadow-sm">
          <div className="size-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-100">
            <AlertTriangle className="size-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-medium text-slate-900">
              পেজটি লোড করা যায়নি
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-normal leading-relaxed">
              নেটওয়ার্ক সমস্যা বা নতুন আপডেটের কারণে পেজটি খুলতে সমস্যা হয়েছে।
              পুনরায় চেষ্টা করুন অথবা পেজ রিলোড দিন।
            </p>
          </div>
          <div className="flex items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-normal cursor-pointer"
            >
              <RotateCcw className="size-4" />
              <span>আবার চেষ্টা</span>
            </button>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs sm:text-sm font-normal cursor-pointer"
            >
              <RefreshCw className="size-4" />
              <span>পেজ রিলোড</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
