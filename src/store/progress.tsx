import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@english_app_progress_v2';
export const DAILY_GOAL_XP = 100;

interface ProgressData {
  completedIds: string[];
  xp: number;
  dailyXp: number;
  streak: number;
  lastActiveDate: string | null;
}

interface ProgressContextValue extends ProgressData {
  isCompleted: (topicId: string) => boolean;
  completeTopic: (topicId: string, earnedXp: number) => void;
  resetProgress: () => void;
}

const DEFAULT_DATA: ProgressData = {
  completedIds: [],
  xp: 0,
  dailyXp: 0,
  streak: 0,
  lastActiveDate: null,
};

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { readonly children: React.ReactNode }) {
  const [data, setData] = useState<ProgressData>(DEFAULT_DATA);

  useEffect(() => {
    void AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw) as ProgressData;
        const today = getTodayKey();
        const yesterday = getYesterdayKey();
        const isStreakAlive = parsed.lastActiveDate === today || parsed.lastActiveDate === yesterday;
        const isToday = parsed.lastActiveDate === today;

        setData({
          ...DEFAULT_DATA,
          ...parsed,
          dailyXp: isToday ? parsed.dailyXp : 0,
          streak: isStreakAlive ? parsed.streak : 0,
        });
      } catch {
        // Игнорируем повреждённые данные
      }
    });
  }, []);

  const persist = useCallback((next: ProgressData) => {
    setData(next);
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const isCompleted = useCallback(
    (topicId: string) => data.completedIds.includes(topicId),
    [data.completedIds]
  );

  const completeTopic = useCallback(
    (topicId: string, earnedXp: number) => {
      const today = getTodayKey();
      const yesterday = getYesterdayKey();
      const alreadyDone = data.completedIds.includes(topicId);
      const isToday = data.lastActiveDate === today;

      let nextStreak = data.streak;
      if (!isToday) {
        nextStreak = data.lastActiveDate === yesterday ? data.streak + 1 : 1;
      }

      const gained = alreadyDone ? 10 : earnedXp;
      const next: ProgressData = {
        completedIds: alreadyDone ? data.completedIds : [...data.completedIds, topicId],
        xp: data.xp + gained,
        dailyXp: (isToday ? data.dailyXp : 0) + gained,
        streak: nextStreak,
        lastActiveDate: today,
      };
      persist(next);
    },
    [data, persist]
  );

  const resetProgress = useCallback(() => {
    persist(DEFAULT_DATA);
  }, [persist]);

  const value = useMemo(
    () => ({ ...data, isCompleted, completeTopic, resetProgress }),
    [data, isCompleted, completeTopic, resetProgress]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used inside ProgressProvider');
  }
  return ctx;
}
