import { MessageSquareHeart, Search } from 'lucide-react';
import { useState } from 'react';
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from './ui/accordion';

export function Help() {
	const [searchQuery, setSearchQuery] = useState('');

	const faqs = [
		// General Suite
		{
			q: 'What is Kythia Suite?',
			a: 'Kythia Suite is the central hub of the Kythia ecosystem. It lets you launch, manage, and update all your Kythia apps — Workspace, Data, Shell, Snappy, Convert, Downloader, and more — from one unified interface.',
		},
		{
			q: 'How do I launch other Kythia apps from Suite?',
			a: 'From the sidebar, navigate to the app you want to open (e.g. Workspace, Data, Shell). Each page has a launch button that opens the corresponding Kythia application window.',
		},
		{
			q: 'Can I manage all my Kythia apps from one place?',
			a: "Yes! Kythia Suite is designed to be your command center. You can track updates, launch apps, and get a bird's-eye view of the full Kythia ecosystem from the home dashboard.",
		},
		{
			q: 'Are my settings and data synced across Kythia apps?',
			a: 'Each Kythia app manages its own local data independently. Kythia Suite acts as the launcher and manager — it does not sync or share data between apps, ensuring each tool remains self-contained and private.',
		},
		{
			q: 'How do I update my Kythia apps?',
			a: 'Kythia Suite has a built-in update checker accessible from the About page. Each individual Kythia app also handles its own updates when launched.',
		},
		{
			q: 'Is Kythia Suite free and open source?',
			a: 'Yes! Every app in the Kythia ecosystem — including Suite, Workspace, Data, Shell, Snappy, Convert, and Downloader — is completely free and open source under the MIT license.',
		},

		// Kythia Workspace
		{
			q: 'What is Kythia Workspace?',
			a: 'Kythia Workspace is a native database management tool built for developers. It lets you connect to PostgreSQL, MySQL, and other databases, browse tables, run SQL queries, export data, and manage users — all from a slick, fast desktop interface.',
		},
		{
			q: 'Which databases does Kythia Workspace support?',
			a: 'Kythia Workspace currently supports PostgreSQL and MySQL. Support for additional databases like SQLite and MariaDB is planned for future releases.',
		},
		{
			q: 'Can I run raw SQL queries in Kythia Workspace?',
			a: 'Absolutely. Kythia Workspace includes a full SQL editor with syntax highlighting and a result grid. You can write, run, and inspect the output of any query directly in the app.',
		},

		// Kythia Data
		{
			q: 'What is Kythia Data?',
			a: 'Kythia Data is a standalone, ultra-lightweight database client optimized for speed and simplicity. It offers a clean interface for browsing schemas, editing table data in-grid, and running SQL, with zero bloat.',
		},
		{
			q: 'How is Kythia Data different from Kythia Workspace?',
			a: 'Kythia Data is designed for quick, focused database work — think rapid inspection and edits. Kythia Workspace is the full-featured client with advanced tools like user management, backups, and richer SQL editor features.',
		},

		// Kythia Shell
		{
			q: 'What is Kythia Shell?',
			a: 'Kythia Shell is a native SSH terminal manager. It stores your SSH connection profiles, lets you open terminal sessions to remote servers with one click, and gives you a clean, distraction-free terminal experience.',
		},
		{
			q: 'Does Kythia Shell support SSH keys?',
			a: 'Yes, Kythia Shell supports SSH key-based authentication in addition to password authentication. You can configure each connection profile independently with its own credentials.',
		},
		{
			q: 'Can I open multiple SSH sessions at once in Kythia Shell?',
			a: 'Yes! Kythia Shell opens each terminal session as a separate application window, so you can run and monitor multiple remote server sessions simultaneously.',
		},

		// Kythia Snappy
		{
			q: 'What is Kythia Snappy?',
			a: 'Kythia Snappy is a lightning-fast, privacy-first productivity suite and clipboard manager for Windows. It automatically saves your copied text and images so you can retrieve them anytime via a global shortcut or from the system tray.',
		},
		{
			q: 'Does Kythia Snappy support Screen OCR and Text Snippets?',
			a: 'Yes! In addition to clipboard history, Kythia Snappy features built-in Screen OCR for extracting text directly from your screen, a Text Snippets & Text Expander manager for frequently used templates, and quick Emoji & Kaomoji pickers.',
		},
		{
			q: 'Is my clipboard data private in Kythia Snappy?',
			a: 'Completely. Kythia Snappy runs 100% locally — your clipboard history, snippets, and OCR processing are stored and executed locally on your machine without leaving your device.',
		},
		{
			q: 'How do I access my clipboard history with Kythia Snappy?',
			a: 'You can open your clipboard history at any time using the global shortcut (default: Alt+Shift+V) or by clicking the Kythia Snappy icon in your Windows system tray.',
		},

		// Kythia Convert
		{
			q: 'What is Kythia Convert?',
			a: 'Kythia Convert is a fast, local file conversion tool. It lets you convert images, videos, audio, and documents between different formats — all processed on your machine without uploading anything to the cloud.',
		},
		{
			q: 'Does Kythia Convert upload my files anywhere?',
			a: 'No. All conversions in Kythia Convert happen locally on your device using native processing. Your files never leave your machine.',
		},

		// Kythia Downloader
		{
			q: 'What is Kythia Downloader?',
			a: 'Kythia Downloader is a native download manager and media downloader. It supports downloading videos, audio, and other content from popular platforms, and gives you control over quality, format, and save location.',
		},
		{
			q: 'Which sites does Kythia Downloader support?',
			a: 'Kythia Downloader is powered by yt-dlp under the hood, so it supports hundreds of sites including YouTube, Twitter, Instagram, TikTok, and many more.',
		},
	];

	const filteredFaqs = faqs.filter((faq) => {
		const searchLower = searchQuery.toLowerCase();
		const matchQ = faq.q.toLowerCase().includes(searchLower);
		const matchA =
			typeof faq.a === 'string'
				? faq.a.toLowerCase().includes(searchLower)
				: false;
		return matchQ || matchA;
	});

	return (
		<div className="relative h-full flex flex-col animate-in fade-in duration-700 overflow-hidden">
			{/* Hero Header with Image Banner */}
			<div className="relative shrink-0 min-h-[520px] flex flex-col items-center justify-center text-center rounded-2xl overflow-hidden mt-4 shadow-md border border-white/10">
				<div className="absolute inset-0 z-0 bg-background">
					<img
						src="/help.webp"
						alt="Help Background"
						className="w-full h-full object-cover object-center "
					/>
					<div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
				</div>
				<div className="relative z-10 flex flex-col items-center justify-center pt-8 pb-4">
					<h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground to-foreground/60 drop-shadow-sm">
						How can we help you?
					</h2>
					<p className="text-base text-muted-foreground max-w-lg mb-8 drop-shadow-sm font-medium">
						Find answers to common questions, discover useful keyboard
						shortcuts, and learn how to make the most out of Kythia Suite.
					</p>

					{/* Search Bar */}
					<div className="relative w-full max-w-xl group px-4">
						<div className="relative flex items-center bg-background/80 backdrop-blur-xl border border-white/10 dark:border-white/5 rounded-2xl shadow-xl overflow-hidden focus-within:ring-2 ring-primary/50 transition-all duration-300">
							<Search className="w-5 h-5 text-muted-foreground ml-4 shrink-0" />
							<input
								type="text"
								placeholder="Search for answers..."
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								className="w-full bg-transparent border-none outline-none py-4 px-4 text-foreground placeholder:text-muted-foreground/60"
							/>
						</div>
					</div>
				</div>
			</div>

			{/* Content Container (Single Column) */}
			<div className="relative z-10 flex flex-col gap-8 pt-8 pb-12 overflow-y-auto custom-scrollbar px-4 lg:px-8 max-w-4xl mx-auto w-full">
				{/* FAQ Section */}
				<div className="space-y-6 flex flex-col">
					<div className="flex items-center gap-3 mb-2 px-1">
						<div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center shadow-lg shadow-primary/5">
							<MessageSquareHeart className="w-5 h-5 text-primary" />
						</div>
						<div>
							<h3 className="text-xl font-bold">Frequently Asked</h3>
							<p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
								Quick Solutions
							</p>
						</div>
					</div>

					<div className="py-6 flex-1 relative overflow-hidden group">
						<Accordion className="w-full space-y-3">
							{filteredFaqs.length > 0 ? (
								filteredFaqs.map((faq, i) => (
									<AccordionItem
										key={i}
										value={`item-${i}`}
										className="border border-white/10 dark:border-white/5 rounded-2xl px-5 bg-white/50 dark:bg-white/5 data-[state=open]:bg-white/80 dark:data-[state=open]:bg-white/10 hover:bg-white/80 dark:hover:bg-white/10 transition-colors duration-300 shadow-sm"
									>
										<AccordionTrigger className="hover:no-underline py-4 text-left font-semibold text-[15px]">
											{faq.q}
										</AccordionTrigger>
										<AccordionContent className="text-muted-foreground leading-relaxed pb-4 pt-1">
											{faq.a}
										</AccordionContent>
									</AccordionItem>
								))
							) : (
								<div className="py-8 text-center text-muted-foreground text-sm">
									No FAQs found matching "{searchQuery}"
								</div>
							)}
						</Accordion>
					</div>
				</div>
			</div>
		</div>
	);
}
