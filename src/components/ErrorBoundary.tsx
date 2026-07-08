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
				<div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-6 animate-in fade-in duration-500 relative overflow-hidden">
					<div className="max-w-lg w-full bg-white/60 dark:bg-card/60 backdrop-blur-2xl border border-destructive/20 rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden relative z-10 group">
						{/* Banner Image */}
						<div className="h-48 w-full relative overflow-hidden bg-destructive/10">
							<img
								src="/error.webp"
								alt="Error Banner"
								className="w-full h-full object-cover transition-transform duration-700 grayscale mix-blend-overlay opacity-60 dark:opacity-80"
							/>
							<div className="absolute inset-0 bg-gradient-to-t from-white/90 via-destructive/20 to-destructive/10 dark:from-card/90 dark:via-destructive/40 dark:to-destructive/20" />

							<div className="absolute bottom-4 left-6 flex items-center gap-3">
								<div className="w-12 h-12 bg-destructive/10 dark:bg-destructive/20 backdrop-blur-md rounded-2xl border border-destructive/30 flex items-center justify-center shadow-[0_0_15px_rgba(220,38,38,0.3)]">
									<AlertTriangle className="w-6 h-6 text-destructive drop-shadow-md" />
								</div>
								<div>
									<h1 className="text-2xl font-black tracking-tight text-foreground dark:text-white drop-shadow-md">
										System Error
									</h1>
									<p className="text-xs font-bold uppercase tracking-widest text-destructive drop-shadow-sm">
										Application Crashed
									</p>
								</div>
							</div>
						</div>

						{/* Content Area */}
						<div className="p-6 md:p-8 flex flex-col">
							<p className="text-muted-foreground text-[15px] mb-6 leading-relaxed font-medium">
								Kythia encountered an unexpected fatal error and could not
								continue. The details have been logged automatically.
							</p>

							<div className="bg-destructive/5 dark:bg-black/50 rounded-xl p-4 w-full mb-8 text-left overflow-auto border border-destructive/20 max-h-48 shadow-inner relative group-hover:border-destructive/40 transition-colors">
								{/* <div className="absolute top-0 right-0 px-3 py-1 bg-destructive/10 dark:bg-destructive/20 rounded-bl-xl text-[10px] font-bold text-destructive uppercase tracking-widest backdrop-blur-md">
									Error Stack
								</div> */}
								<code className="text-[13px] text-destructive font-mono whitespace-pre-wrap leading-relaxed mt-4 block">
									{this.state.error?.message || 'Unknown error occurred'}
									{'\n\n'}
									{this.state.error?.stack}
								</code>
							</div>

							<div className="flex gap-4">
								<Button
									onClick={this.handleReset}
									className="flex-1 h-14 rounded-xl font-black uppercase tracking-wider text-[15px] bg-destructive hover:bg-destructive/90 text-destructive-foreground border-b-[4px] border-red-900 active:border-b-0 active:translate-y-[4px] transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(220,38,38,0.3)] active:shadow-none"
								>
									<RefreshCw className="w-5 h-5" />
									RELOAD KYTHIA
								</Button>
							</div>
						</div>
					</div>
				</div>
			);
		}

		return this.props.children;
	}
}
