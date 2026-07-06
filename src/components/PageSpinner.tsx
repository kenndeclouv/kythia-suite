import { Loader2 } from 'lucide-react';

export function PageSpinner() {
	return (
		<div className="w-full h-full flex flex-col items-center justify-center min-h-[40vh] animate-in fade-in duration-500">
			<div className="relative">
				<div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
				<Loader2 className="w-10 h-10 text-primary animate-spin relative z-10" />
			</div>
			<p className="mt-4 text-sm font-medium text-muted-foreground tracking-widest uppercase animate-pulse">
				Loading
			</p>
		</div>
	);
}
