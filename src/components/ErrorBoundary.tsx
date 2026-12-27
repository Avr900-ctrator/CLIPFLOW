import { Component, type ErrorInfo, type ReactNode } from 'react';
import ClipFlowLogo from './ClipFlowLogo';

interface Props {
  children: ReactNode;
}
interface State {
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ClipFlow crashed:', error, info.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-bg px-6 text-center">
          <ClipFlowLogo size={44} />
          <div>
            <h1 className="text-2xl font-bold text-text">Something broke. Reload.</h1>
            <p className="mt-2 text-sm text-muted">
              Your data is safe in this browser. Reload to get back to work.
            </p>
          </div>
          <button
            onClick={this.handleReload}
            className="min-h-[44px] rounded-xl bg-primary px-6 py-2.5 font-semibold text-text transition-transform hover:scale-[1.03] active:scale-[0.97]"
          >
            Reload ClipFlow
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
