import { getVersion } from '@tauri-apps/api/app';
import { openUrl } from '@tauri-apps/plugin-opener';
import {
	Code2,
	Cpu,
	ExternalLink,
	Globe,
	ShieldCheck,
	Terminal,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import kythiaLogo from '../assets/kythia-app-logo.webp';

export function About() {
	const [version, setVersion] = useState<string>('0.1.0');

	useEffect(() => {
		getVersion()
			.then((v) => setVersion(v))
			.catch(() => { });
	}, []);

	const links = [
		{
			title: 'Creator Website',
			subtitle: 'kenndeclouv.com',
			url: 'https://kenndeclouv.com',
			icon: Globe,
		},
		{
			title: 'Kythia Website',
			subtitle: 'kythia.xyz',
			url: 'https://kythia.xyz',
			icon: Globe,
		},
		{
			title: 'GitHub Profile',
			subtitle: 'github.com/kenndeclouv',
			url: 'https://github.com/kenndeclouv',
			icon: Code2,
		},
		{
			title: 'Source Code Repository',
			subtitle: 'github.com/kenndeclouv/kythia-suite',
			url: 'https://github.com/kenndeclouv/kythia-suite',
			icon: Terminal,
		},
	];

	return (
		<div className="w-full animate-in fade-in duration-500 pb-12">
			{/* Header Section */}
			<div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pb-8 border-b border-border">

				<img
					src={kythiaLogo}
					alt="Kythia Suite Logo"
					className="w-32 h-32 object-contain"
				/>

				<div className="space-y-1.5 flex-1">
					<div className="flex items-center gap-3 flex-wrap">
						<h1 className="text-3xl font-extrabold tracking-tight text-foreground">
							Kythia Suite
						</h1>
						<span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
							v{version}
						</span>
					</div>
					<p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
						The unified desktop launcher and management command center for the
						entire Kythia ecosystem.
					</p>
				</div>
			</div>

			{/* Core Specs Grid */}
			<div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8">
				<div className="border border-border rounded-2xl p-4 bg-card/40 flex flex-col justify-between space-y-2">
					<div className="flex items-center gap-2.5 text-muted-foreground">
						<Cpu className="w-4 h-4 text-primary" />
						<span className="text-xs font-bold uppercase tracking-wider">
							Core Engine
						</span>
					</div>
					<div>
						<p className="font-bold text-foreground text-sm">Rust & Tauri v2</p>
						<p className="text-xs text-muted-foreground mt-0.5">
							Native performance & minimal memory footprint
						</p>
					</div>
				</div>

				<div className="border border-border rounded-2xl p-4 bg-card/40 flex flex-col justify-between space-y-2">
					<div className="flex items-center gap-2.5 text-muted-foreground">
						<Terminal className="w-4 h-4 text-primary" />
						<span className="text-xs font-bold uppercase tracking-wider">
							Platform
						</span>
					</div>
					<div>
						<p className="font-bold text-foreground text-sm">
							Windows Desktop
						</p>
						<p className="text-xs text-muted-foreground mt-0.5">
							Optimized for modern Windows workflows
						</p>
					</div>
				</div>

				<div className="border border-border rounded-2xl p-4 bg-card/40 flex flex-col justify-between space-y-2">
					<div className="flex items-center gap-2.5 text-muted-foreground">
						<ShieldCheck className="w-4 h-4 text-primary" />
						<span className="text-xs font-bold uppercase tracking-wider">
							Privacy First
						</span>
					</div>
					<div>
						<p className="font-bold text-foreground text-sm">100% Offline Capable</p>
						<p className="text-xs text-muted-foreground mt-0.5">
							Zero telemetry or background tracking
						</p>
					</div>
				</div>
			</div>

			{/* About Description Card */}
			<div className="mt-8 border border-border rounded-2xl p-6 bg-card/40 space-y-4">
				<h2 className="text-lg font-bold tracking-tight text-foreground">
					About the Project
				</h2>
				<div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
					<p>
						Kythia Suite brings together all your Kythia developer tools —
						Workspace, Data, Shell, Snappy, Convert, Downloader, and more — into
						one streamlined interface.
					</p>
					<p>
						Built from the ground up as a fast, clean alternative to bloated
						traditional utilities, Kythia focuses on immediate startup times,
						uncompromised privacy, and cohesive desktop ergonomics.
					</p>
				</div>
			</div>

			{/* Useful Links Section */}
			<div className="mt-8 space-y-3">
				<h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
					Official Resources
				</h2>
				<div className="border border-border rounded-2xl divide-y divide-border overflow-hidden bg-card/30">
					{links.map((link) => {
						const Icon = link.icon;
						return (
							<div
								key={link.title}
								onClick={() => openUrl(link.url)}
								className="flex items-center justify-between p-4 hover:bg-accent/50 transition-colors cursor-pointer group"
							>
								<div className="flex items-center gap-3.5">
									<div className="w-9 h-9 rounded-xl bg-muted/60 border border-border flex items-center justify-center text-foreground group-hover:text-primary transition-colors">
										<Icon className="w-4 h-4" />
									</div>
									<div>
										<p className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">
											{link.title}
										</p>
										<p className="text-xs text-muted-foreground">
											{link.subtitle}
										</p>
									</div>
								</div>
								<ExternalLink className="w-4 h-4 text-muted-foreground opacity-60 group-hover:opacity-100 group-hover:text-primary transition-all" />
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
}

