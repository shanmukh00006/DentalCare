import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, PhoneCall } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled Application Error caught by ErrorBoundary:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-8 text-center">
            <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-amber-200">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 mb-2">VIJAY'S DENTAL CARE</h1>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              We encountered a temporary interface loading issue. Please refresh the page or contact our Addanki clinic reception directly.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
              <button
                onClick={this.handleReload}
                className="inline-flex items-center justify-center px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-xl shadow-sm transition text-sm gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Reload Page
              </button>
              <a
                href="tel:+919550954235"
                className="inline-flex items-center justify-center px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded-xl transition text-sm gap-2 border border-slate-300"
              >
                <PhoneCall className="w-4 h-4 text-teal-600" />
                Call Helpline
              </a>
            </div>
            <p className="text-xs text-slate-400">
              Helpline / WhatsApp: +91 95509 54235 | Addanki, AP
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
