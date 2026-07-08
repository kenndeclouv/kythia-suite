import React, { Suspense, useEffect, useState } from 'react';
import { Route, HashRouter as Router, Routes } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import { ThemeProvider } from './components/theme-provider';
import {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from './components/ui/sidebar';
import { Toaster } from './components/ui/sonner';
import { TooltipProvider } from './components/ui/tooltip';
import { SHOP_ITEMS } from './lib/shop';

// Lazy-loaded pages
const Profile = React.lazy(() =>
	import('./components/Profile').then((m) => ({ default: m.Profile })),
);
const Settings = React.lazy(() =>
	import('./components/Settings').then((m) => ({ default: m.Settings })),
);
const About = React.lazy(() =>
	import('./components/About').then((m) => ({ default: m.About })),
);
const Help = React.lazy(() =>
	import('./components/Help').then((m) => ({ default: m.Help })),
);
const Shop = React.lazy(() =>
	import('./components/Shop').then((m) => ({ default: m.Shop })),
);
const Home = React.lazy(() =>
	import('./components/Home').then((m) => ({ default: m.Home })),
);
const Workspace = React.lazy(() =>
	import('./components/Workspace').then((m) => ({ default: m.Workspace })),
);
const Data = React.lazy(() =>
	import('./components/Data').then((m) => ({ default: m.Data })),
);
const Shell = React.lazy(() =>
	import('./components/Shell').then((m) => ({ default: m.Shell })),
);
const Convert = React.lazy(() =>
	import('./components/Convert').then((m) => ({ default: m.Convert })),
);
const Downloader = React.lazy(() =>
	import('./components/Downloader').then((m) => ({ default: m.Downloader })),
);
const Control = React.lazy(() =>
	import('./components/Control').then((m) => ({ default: m.Control })),
);
const Api = React.lazy(() =>
	import('./components/Api').then((m) => ({ default: m.Api })),
);
const Snappy = React.lazy(() =>
	import('./components/Snappy').then((m) => ({ default: m.Snappy })),
);
const Gallery = React.lazy(() =>
	import('./components/Gallery').then((m) => ({ default: m.Gallery })),
);

import { Loader2 } from 'lucide-react';
import loadingAnimation from './assets/loading-animation.webp';
import { GamificationBadge } from './components/GamificationBadge';
import { CommandPalette } from './components/layout/CommandPalette';
import { GlobalContextMenu } from './components/layout/GlobalContextMenu';
import { TitleBar } from './components/layout/TitleBar';

function GlobalCommandPalette() {
	const [isOpen, setIsOpen] = useState(false);

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
				e.preventDefault();
				setIsOpen((prev) => !prev);
			}
		};
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, []);

	return <CommandPalette isOpen={isOpen} onClose={() => setIsOpen(false)} />;
}

function MainWindow({ children }: { children?: React.ReactNode }) {
	return (
		<TooltipProvider>
			<TitleBar />
			<SidebarProvider>
				<div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
					{/* App Sidebar */}
					<Sidebar />

					{/* Main Content Area */}
					<SidebarInset className="flex-1 flex flex-col overflow-hidden bg-background relative">
						{/* Top Fade Overlay */}
						<div className="absolute top-0 left-0 right-0 h-12 bg-gradient-to-b from-background via-background/80 to-transparent z-40 pointer-events-none" />

						<header
							data-tauri-drag-region
							className="absolute top-10 left-8 right-8 flex items-center justify-between z-50 pointer-events-none"
						>
							<div className="pointer-events-auto app-region-no-drag">
								<SidebarTrigger className="liquid-glass h-11 w-11 rounded-full border border-border/50 shadow-md" />
							</div>
							<div className="pointer-events-auto app-region-no-drag">
								<GamificationBadge />
							</div>
						</header>

						<main className="flex-1 overflow-auto px-8 pb-8 pt-[110px] flex flex-col relative z-10 app-region-drag-disable">
							<div className="flex-1 flex flex-col app-region-no-drag">
								{children}
							</div>
						</main>
					</SidebarInset>
				</div>
			</SidebarProvider>
		</TooltipProvider>
	);
}

import { useGamification } from './hooks/useGamification';

function App() {
	const [isLoading, setIsLoading] = useState(true);
	const { data, loading: isDataLoading } = useGamification();

	useEffect(() => {
		if (isDataLoading || !data) return;

		const theme = SHOP_ITEMS.find((t) => t.id === data.active_theme);
		if (theme?.cssVars) {
			Object.entries(theme.cssVars).forEach(([key, val]) => {
				document.documentElement.style.setProperty(key, val as string);
			});
		} else {
			document.documentElement.style.removeProperty('--primary');
			document.documentElement.style.removeProperty('--ring');
			document.documentElement.style.removeProperty('--sidebar-ring');
			document.documentElement.style.removeProperty('--theme-sidebar-dark');
			document.documentElement.style.removeProperty(
				'--theme-sidebar-accent-dark',
			);
			document.documentElement.style.removeProperty('--theme-sidebar-light');
			document.documentElement.style.removeProperty(
				'--theme-sidebar-accent-light',
			);
		}

		if (isLoading) {
			setTimeout(() => {
				setIsLoading(false);
			}, 600); // Wait a bit to show the loading screen smoothly
		}
	}, [data?.active_theme, isDataLoading, isLoading, data]);

	const LoadingScreen = (
		<div
			data-tauri-drag-region
			className="flex h-screen w-full bg-background text-foreground items-center justify-center flex-col space-y-8 relative overflow-hidden"
		>
			{/* Decorative background blurs */}
			<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
			<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-secondary/20 rounded-full blur-2xl" />

			<div className="relative w-48 h-48 flex items-center justify-center">
				<img src={loadingAnimation} alt="Loading Animation" />
			</div>

			<div className="relative flex flex-col items-center">
				<h2 className="text-3xl font-extrabold tracking-tight text-foreground">
					KYTHIA
				</h2>
				<div className="text-sm text-muted-foreground uppercase tracking-[0.3em] font-medium mt-2 flex items-center gap-2">
					<span>Initializing Kythia Suite</span>
					<Loader2 className="w-3 h-3 text-primary animate-spin" />
				</div>
			</div>
		</div>
	);

	return (
		<ThemeProvider
			attribute="class"
			defaultTheme="system"
			enableSystem
			disableTransitionOnChange
		>
			{isLoading ? (
				LoadingScreen
			) : (
				<Router>
					<GlobalContextMenu>
						<GlobalCommandPalette />
						<Suspense fallback={LoadingScreen}>
							<Routes>
								<Route
									path="/"
									element={
										<MainWindow>
											<Home />
										</MainWindow>
									}
								/>
								<Route
									path="/workspace"
									element={
										<MainWindow>
											<Workspace />
										</MainWindow>
									}
								/>
								<Route
									path="/gallery"
									element={
										<MainWindow>
											<Gallery />
										</MainWindow>
									}
								/>
								<Route
									path="/data"
									element={
										<MainWindow>
											<Data />
										</MainWindow>
									}
								/>
								<Route
									path="/shell"
									element={
										<MainWindow>
											<Shell />
										</MainWindow>
									}
								/>
								<Route
									path="/convert"
									element={
										<MainWindow>
											<Convert />
										</MainWindow>
									}
								/>
								<Route
									path="/downloader"
									element={
										<MainWindow>
											<Downloader />
										</MainWindow>
									}
								/>
								<Route
									path="/control"
									element={
										<MainWindow>
											<Control />
										</MainWindow>
									}
								/>
								<Route
									path="/api"
									element={
										<MainWindow>
											<Api />
										</MainWindow>
									}
								/>
								<Route
									path="/snappy"
									element={
										<MainWindow>
											<Snappy />
										</MainWindow>
									}
								/>
								<Route
									path="/profile"
									element={
										<MainWindow>
											<Profile />
										</MainWindow>
									}
								/>
								<Route
									path="/shop"
									element={
										<MainWindow>
											<Shop />
										</MainWindow>
									}
								/>
								<Route
									path="/settings"
									element={
										<MainWindow>
											<Settings />
										</MainWindow>
									}
								/>
								<Route
									path="/about"
									element={
										<MainWindow>
											<About />
										</MainWindow>
									}
								/>
								<Route
									path="/help"
									element={
										<MainWindow>
											<Help />
										</MainWindow>
									}
								/>
							</Routes>
						</Suspense>
					</GlobalContextMenu>
				</Router>
			)}
			<Toaster theme="system" position="top-center" />

			{/* Global Liquid Glass SVG Filter */}
			<svg style={{ display: 'none' }}>
				<filter
					id="liquid-glass-filter"
					x="0%"
					y="0%"
					width="100%"
					height="100%"
					filterUnits="objectBoundingBox"
				>
					<feTurbulence
						type="fractalNoise"
						baseFrequency="0.01 0.01"
						numOctaves="1"
						seed="5"
						result="turbulence"
					/>
					<feComponentTransfer in="turbulence" result="mapped">
						<feFuncR type="gamma" amplitude="1" exponent="10" offset="0.5" />
						<feFuncG type="gamma" amplitude="0" exponent="1" offset="0" />
						<feFuncB type="gamma" amplitude="0" exponent="1" offset="0.5" />
					</feComponentTransfer>
					<feGaussianBlur in="turbulence" stdDeviation="3" result="softMap" />
					<feSpecularLighting
						in="softMap"
						surfaceScale="5"
						specularConstant="1"
						specularExponent="100"
						lightingColor="white"
						result="specLight"
					>
						<fePointLight x="-200" y="-200" z="300" />
					</feSpecularLighting>
					<feComposite
						in="specLight"
						operator="arithmetic"
						k1="0"
						k2="1"
						k3="1"
						k4="0"
						result="litImage"
					/>
					<feDisplacementMap
						in="SourceGraphic"
						in2="softMap"
						scale="50"
						xChannelSelector="R"
						yChannelSelector="G"
					/>
				</filter>
			</svg>
		</ThemeProvider>
	);
}

export default App;
