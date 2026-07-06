import {
	Activity,
	Code,
	Coffee,
	Key,
	Moon,
	Palette,
	Shield,
	ShieldAlert,
	Skull,
	Terminal,
} from 'lucide-react';
import type React from 'react';

export interface AchievementCatalog {
	id: string;
	title: string;
	description: string;
	rewardXp: number;
	rewardCoins: number;
	icon: React.ComponentType<{ size?: number; className?: string }>;
	color: string;
	progressTarget?: number;
	progressType?: 'minutes' | 'count';
}

export const ACHIEVEMENTS: AchievementCatalog[] = [
	// Starter Achievements
	{
		id: 'first_connection',
		title: 'First Convert',
		description: 'Convert your very first file.',
		rewardXp: 50,
		rewardCoins: 10,
		icon: Terminal,
		color: 'text-blue-500',
	},
	{
		id: 'query_beginner',
		title: 'Format Shifter',
		description: 'Convert a file to a different format.',
		rewardXp: 120,
		rewardCoins: 25,
		icon: Terminal,
		color: 'text-rose-500',
	},
	{
		id: 'snippet_creator',
		title: 'Batch Master',
		description: 'Add multiple files to the conversion queue.',
		rewardXp: 80,
		rewardCoins: 10,
		icon: Code,
		color: 'text-emerald-500',
	},

	// Power User Achievements
	{
		id: 'query_master',
		title: 'Media Engine',
		description: 'Convert over 10 files in a single batch.',
		rewardXp: 200,
		rewardCoins: 40,
		icon: Code,
		color: 'text-cyan-500',
	},
	{
		id: 'data_architect',
		title: 'Headless Ninja',
		description: 'Use the Windows Context Menu to convert a file.',
		rewardXp: 100,
		rewardCoins: 20,
		icon: Activity,
		color: 'text-fuchsia-500',
	},
	{
		id: 'table_wizard',
		title: 'Privacy Guard',
		description: 'Convert a file with Strip Metadata enabled.',
		rewardXp: 150,
		rewardCoins: 30,
		icon: Terminal,
		color: 'text-violet-500',
	},
	{
		id: 'port_forwarder',
		title: 'Auto Opener',
		description: 'Convert a file with Open Folder After Convert enabled.',
		rewardXp: 150,
		rewardCoins: 30,
		icon: Activity,
		color: 'text-orange-400',
	},
	{
		id: 'security_guard',
		title: 'Lossless Purist',
		description: 'Convert a file using lossless quality.',
		rewardXp: 200,
		rewardCoins: 50,
		icon: Shield,
		color: 'text-yellow-500',
	},

	// Time & Commitment
	{
		id: 'night_owl',
		title: 'Night Owl',
		description: 'Convert files past midnight. The content never sleeps.',
		rewardXp: 250,
		rewardCoins: 50,
		icon: Moon,
		color: 'text-indigo-400',
	},
	{
		id: 'early_bird',
		title: 'Early Bird',
		description: 'Convert files before 6 AM. The early bird gets the render.',
		rewardXp: 250,
		rewardCoins: 50,
		icon: Coffee,
		color: 'text-amber-600',
	},
	{
		id: 'customizer',
		title: 'The Artist',
		description: 'Purchase and equip a premium app theme.',
		rewardXp: 100,
		rewardCoins: 20,
		icon: Palette,
		color: 'text-pink-500',
	},

	// Hardcore / Chaos
	{
		id: 'bobby_tables',
		title: 'Storage Eater',
		description: 'Convert a file into a completely uncompressed format.',
		rewardXp: 300,
		rewardCoins: 60,
		icon: Skull,
		color: 'text-red-500',
	},
	{
		id: 'root_access',
		title: 'Deep Web',
		description: 'Convert a highly obscure media format.',
		rewardXp: 150,
		rewardCoins: 50,
		icon: Key,
		color: 'text-yellow-600',
	},
	{
		id: 'access_denied',
		title: 'Corrupted File',
		description: 'Encounter a conversion failure due to a bad source file.',
		rewardXp: 100,
		rewardCoins: 20,
		icon: ShieldAlert,
		color: 'text-rose-600',
	},
];
