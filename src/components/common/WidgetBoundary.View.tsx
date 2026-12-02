import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface WidgetBoundaryProps {
  title?: string;
  children: React.ReactNode;
}

interface WidgetBoundaryState {
  hasError: boolean;
  message: string;
}

/**
 * Isolated error boundary for Terminal & Dashboard panes.
 */
export class WidgetBoundaryView extends React.Component<WidgetBoundaryProps, WidgetBoundaryState> {
  public state: WidgetBoundaryState = { hasError: false, message: '' };

  public static getDerivedStateFromError(error: Error): WidgetBoundaryState {
    return { hasError: true, message: error.message || 'Widget render error' };
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, message: '' });
  };

  public render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-start gap-2 rounded-lg border border-red-500/40 bg-slate-900 p-4 text-xs text-slate-200">
          <div className="flex items-center gap-2 font-semibold text-red-400">
            <AlertTriangle className="h-4 w-4" />
            <span>{this.props.title ?? 'Widget'} encountered an error</span>
          </div>
          <p className="text-slate-400">{this.state.message}</p>
          <button
            type="button"
            onClick={this.handleReset}
            className="inline-flex items-center gap-1 rounded bg-slate-800 px-2.5 py-1 text-slate-200 hover:bg-slate-700"
          >
            <RotateCcw className="h-3 w-3" />
            Retry Pane
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
