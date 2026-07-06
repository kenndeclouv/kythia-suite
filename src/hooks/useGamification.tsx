import { invoke } from '@tauri-apps/api/core';
import { Trophy } from 'lucide-react';
import type React from 'react';
import {
	createContext,
	createElement,
	useContext,
	useEffect,
	useState,
} from 'react';
import { toast } from 'sonner';
import { ACHIEVEMENTS } from '../lib/achievements';
import { SHOP_ITEMS } from '../lib/shop';
import type { GamificationData } from '../types';

interface GamificationContextType {
	data: GamificationData;
	loading: boolean;
	addXp: (amount: number) => Promise<void>;
	addCoins: (amount: number) => Promise<void>;
	unlockAchievement: (id: string) => Promise<unknown>;
	playSoundEffect: () => void;
	refresh: () => Promise<void>;
}

const defaultData: GamificationData = {
	level: 1,
	current_xp: 0,
	coins: 0,
	unlocked_achievements: [],
	total_uptime_minutes: 0,
	purchased_items: [],
	active_theme: 'default',
	active_sound_pack: 'none',
	username: 'Developer',
	nickname: 'Newbie',
	active_badge: 'none',
	active_title: 'none',
	avatar_data: null,
};

const GamificationContext = createContext<GamificationContextType | undefined>(
	undefined,
);

let serverListenerRegistered = false;

export function GamificationProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const [data, setData] = useState<GamificationData>(defaultData);
	const [loading, setLoading] = useState(true);

	const refresh = async () => {
		try {
			const res = await invoke<GamificationData>('get_gamification_data');
			setData(res);
		} catch (_error) {
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		let isMounted = true;

		refresh();
		const interval = setInterval(refresh, 10000);

		if (!serverListenerRegistered) {
			serverListenerRegistered = true;
			import('@tauri-apps/api/event').then(({ listen }) => {
				listen<string>('unlock-achievement-server', (event) => {
					if (!isMounted) return;
					const id = event.payload;
					const achievement = ACHIEVEMENTS.find((a) => a.id === id);
					if (achievement) {
						toast.success(`Achievement Unlocked: ${achievement.title}!`, {
							description: `+${achievement.rewardXp} XP  •  +${achievement.rewardCoins} Coins`,
							icon: createElement(Trophy),
						});
					}
					refresh();
				});
			});
		}

		return () => {
			isMounted = false;
			clearInterval(interval);
		};
	}, []);

	const addXp = async (amount: number) => {
		try {
			const res = await invoke<GamificationData>('add_xp', { amount });
			setData(res);
		} catch (_error) {}
	};

	const addCoins = async (amount: number) => {
		try {
			const res = await invoke<GamificationData>('add_coins', { amount });
			setData(res);
		} catch (_error) {}
	};

	const unlockAchievement = async (id: string) => {
		try {
			const achievement = ACHIEVEMENTS.find((a) => a.id === id);
			const rewardXp = achievement ? achievement.rewardXp : 0;
			const rewardCoins = achievement ? achievement.rewardCoins : 0;

			const res = await invoke<{
				success: boolean;
				message: string;
				data: GamificationData;
			}>('unlock_achievement', {
				id,
				rewardXp,
				rewardCoins,
			});
			if (res.success) {
				setData(res.data);
				if (achievement) {
					toast.success(`Achievement Unlocked: ${achievement.title}!`, {
						description: `+${rewardXp} XP  •  +${rewardCoins} Coins`,
						icon: createElement(Trophy),
					});
				}
			}
			return res;
		} catch (_error) {
			return { success: false, message: 'Error', data };
		}
	};

	const playSoundEffect = () => {
		if (data.active_sound_pack && data.active_sound_pack !== 'none') {
			const item = SHOP_ITEMS.find((i) => i.id === data.active_sound_pack);
			if (item?.audioUrl) {
				new Audio(item.audioUrl).play().catch(() => {});
			}
		}
	};

	return (
		<GamificationContext.Provider
			value={{
				data,
				loading,
				addXp,
				addCoins,
				unlockAchievement,
				playSoundEffect,
				refresh,
			}}
		>
			{children}
		</GamificationContext.Provider>
	);
}

export function useGamification() {
	const context = useContext(GamificationContext);
	if (context === undefined) {
		throw new Error(
			'useGamification must be used within a GamificationProvider',
		);
	}
	return context;
}
