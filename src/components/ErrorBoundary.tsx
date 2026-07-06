import { AlertTriangle, RefreshCw } from 'lucide-react';
import React from 'react';
import { logger } from '../lib/logger';
import { Button } from './ui/button';

interface ErrorBoundaryProps {
	children: React.ReactNode;
}

interface ErrorBoundaryState {
	hasError: boolean;
	error: Error | null;
}

export class ErrorBoundary extends React.Component<
	ErrorBoundaryProps,
	ErrorBoundaryState
> {
	constructor(props: ErrorBoundaryProps) {
		super(props);
		this.state = { hasError: false, error: null };
	}

	static getDerivedStateFromError(error: Error): ErrorBoundaryState {
		return { hasError: true, error };
	}

	componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
		logger.error('ErrorBoundary caught an error:', error, errorInfo);
	}

	handleReset = () => {
		this.setState({ hasError: false, error: null });
		window.location.reload();
	};

	render() {
		if (this.state.hasError) {
			return (
				<div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-6 animate-in fade-in duration-500">
					<div className="max-w-md w-full bg-card/50 border border-destructive/20 rounded-3xl p-8 shadow-2xl flex flex-col items-center text-center relative overflow-hidden">
						<div className="absolute top-0 left-0 w-full h-1 bg-destructive" />

						<div className="w-16 h-16 bg-destructive/10 rounded-2xl flex items-center justify-center mb-6">
							<AlertTriangle className="w-8 h-8 text-destructive" />
						</div>

						<h1 className="text-2xl font-black tracking-tight mb-2">
							Something went wrong
						</h1>

						<p className="text-muted-foreground text-sm mb-8">
							The application encountered an unexpected error. Please try
							refreshing.
						</p>

						<div className="bg-background/50 rounded-lg p-4 w-full mb-8 text-left overflow-auto border border-border/50 max-h-32">
							<code className="text-xs text-destructive/80 font-mono whitespace-pre-wrap">
								{this.state.error?.message || 'Unknown error occurred'}
							</code>
						</div>

						<Button
							onClick={this.handleReset}
							className="w-full h-12 rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
						>
							<RefreshCw className="w-4 h-4" />
							Reload Application
						</Button>
					</div>
				</div>
			);
		}

		return this.props.children;
	}
}
