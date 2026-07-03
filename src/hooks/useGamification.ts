import { useState, useEffect, createElement } from 'react';
import { toast } from 'sonner';
import { Trophy } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';
import { GamificationData } from '../types';
import { ACHIEVEMENTS } from '../lib/achievements';
import { SHOP_ITEMS } from '../lib/shop';

let serverListenerRegistered = false;
let globalData: GamificationData = { 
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
  avatar_data: null
};
let globalLoading = true;
let subscribers = new Set<() => void>();
let isPolling = false;

const notifySubscribers = () => subscribers.forEach(fn => fn());

const fetchGlobalData = async () => {
  try {
    const res = await invoke<GamificationData>('get_gamification_data');
    globalData = res;
    globalLoading = false;
    notifySubscribers();
  } catch (error) {
    console.error('Failed to fetch gamification data:', error);
    globalLoading = false;
    notifySubscribers();
  }
};

export function useGamification() {
  const [data, setData] = useState<GamificationData>(globalData);
  const [loading, setLoading] = useState(globalLoading);

  useEffect(() => {
    const subscriber = () => {
      setData(globalData);
      setLoading(globalLoading);
    };
    subscribers.add(subscriber);

    if (!isPolling) {
      isPolling = true;
      fetchGlobalData();
      setInterval(fetchGlobalData, 10000); // refresh every 10s
      
      // Listen for instant updates from other windows/events
      window.addEventListener('gamification-update', fetchGlobalData);

      // Listen for backend achievements only once
      if (!serverListenerRegistered) {
        serverListenerRegistered = true;
        import('@tauri-apps/api/event').then(({ listen }) => {
          listen<string>('unlock-achievement-server', (event) => {
            const id = event.payload;
            const achievement = ACHIEVEMENTS.find(a => a.id === id);
            if (achievement) {
              toast.success(`Achievement Unlocked: ${achievement.title}!`, {
                description: `+${achievement.rewardXp} XP  •  +${achievement.rewardCoins} Coins`,
                icon: createElement(Trophy)
              });
            }
            fetchGlobalData();
          });
        });
      }
    }

    return () => {
      subscribers.delete(subscriber);
    };
  }, []);

  const addXp = async (amount: number) => {
    try {
      const res = await invoke<GamificationData>('add_xp', { amount });
      globalData = res;
      notifySubscribers();
    } catch (error) {
      console.error('Failed to add XP:', error);
    }
  };

  const addCoins = async (amount: number) => {
    try {
      const res = await invoke<GamificationData>('add_coins', { amount });
      globalData = res;
      notifySubscribers();
    } catch (error) {
      console.error('Failed to add Coins:', error);
    }
  };

  const unlockAchievement = async (id: string) => {
    try {
      const achievement = ACHIEVEMENTS.find(a => a.id === id);
      const rewardXp = achievement ? achievement.rewardXp : 0;
      const rewardCoins = achievement ? achievement.rewardCoins : 0;

      const res = await invoke<{ success: boolean, message: string, data: GamificationData }>('unlock_achievement', { 
        id, 
        rewardXp, 
        rewardCoins 
      });
      if (res.success) {
        globalData = res.data;
        notifySubscribers();
        if (achievement) {
          toast.success(`Achievement Unlocked: ${achievement.title}!`, {
            description: `+${rewardXp} XP  •  +${rewardCoins} Coins`,
            icon: createElement(Trophy)
          });
        }
      }
      return res;
    } catch (error) {
      console.error('Failed to unlock achievement:', error);
      return { success: false, message: 'Error', data: globalData };
    }
  };

  const playSoundEffect = () => {
    if (globalData.active_sound_pack && globalData.active_sound_pack !== 'none') {
      const item = SHOP_ITEMS.find(i => i.id === globalData.active_sound_pack);
      if (item && item.audioUrl) {
        new Audio(item.audioUrl).play().catch(e => console.log('Audio playback prevented:', e));
      }
    }
  };

  return {
    data,
    loading,
    addXp,
    addCoins,
    unlockAchievement,
    playSoundEffect,
    refresh: fetchGlobalData
  };
}
