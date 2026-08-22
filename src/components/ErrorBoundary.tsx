import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCcw, Home } from "lucide-react";
import { Button } from "./Button";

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
    console.error("Uncaught error:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  private handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = "/";
  };

  public render() {
    if (this.state.hasError) {
      let errorMessage = "An unexpected error occurred.";
      let isFirestoreError = false;

      try {
        if (this.state.error?.message) {
          const parsed = JSON.parse(this.state.error.message);
          if (parsed.error && parsed.operationType) {
            errorMessage = `Database Error: ${parsed.error} (${parsed.operationType} at ${parsed.path})`;
            isFirestoreError = true;
          }
        }
      } catch {
        errorMessage = this.state.error?.message || errorMessage;
      }

      return (
        <div className="min-h-screen bg-[#0a0c10] flex flex-col items-center justify-center p-6 text-center">
          <div className="w-20 h-20 rounded-3xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-8">
            <AlertTriangle className="w-10 h-10 text-red-500" />
          </div>
          
          <h1 className="text-3xl font-black text-white mb-4 tracking-tight">
            Something went wrong
          </h1>
          
          <div className="max-w-md bg-white/5 border border-white/10 rounded-2xl p-6 mb-8">
            <p className="text-[#6b7899] font-mono text-xs uppercase tracking-widest mb-2">Error Details</p>
            <p className="text-sm text-[#dde3f0] break-words font-medium">
              {errorMessage}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <Button 
              onClick={this.handleReset}
              className="bg-white/10 hover:bg-white/20 text-white border-white/10"
            >
              <RefreshCcw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
            <Button 
              onClick={this.handleGoHome}
              className="bg-[#4d9fff] hover:bg-[#3d8fef] text-white"
            >
              <Home className="w-4 h-4 mr-2" />
              Go to Home
            </Button>
          </div>

          {isFirestoreError && (
            <p className="mt-8 text-[10px] text-[#6b7899] uppercase tracking-[0.2em] max-w-xs">
              This error has been logged. Please check your Firebase configuration and security rules.
            </p>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
