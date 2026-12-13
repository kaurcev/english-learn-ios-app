import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GITHUB_RAW_CONTENT_URL } from '../config/github';

import fallbackGrammar from '../content/grammar';
import fallbackPronunciation from '../content/pronunciation';
import fallbackProverbs from '../content/proverbs';
import fallbackIdioms from '../content/idioms';

const CONTENT_STORAGE_KEY = '@english_app_cloud_content_v1';

export type CategoryId = 'grammar' | 'pronunciation' | 'proverbs' | 'idioms';
export type ContentMap = Record<CategoryId, string>;

interface StoredCloudData {
  content: ContentMap;
  updatedAt: string | null;
}

interface ContentContextValue {
  content: ContentMap;
  updatedAt: string | null;
  isSyncing: boolean;
  lastSyncError: string | null;
  syncFromGitHub: () => Promise<boolean>;
}

const FALLBACK_CONTENT: ContentMap = {
  grammar: fallbackGrammar,
  pronunciation: fallbackPronunciation,
  proverbs: fallbackProverbs,
  idioms: fallbackIdioms,
};

const ContentContext = createContext<ContentContextValue | null>(null);

async function fetchCategoryMd(category: CategoryId): Promise<string | null> {
  try {
    const url = `${GITHUB_RAW_CONTENT_URL}/${category}.md?t=${Date.now()}`;
    const response = await fetch(url, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache',
      },
    });

    if (!response.ok) return null;

    const text = await response.text();
    const trimmed = text.trim();
    if (!trimmed) return null;

    // Отсекаем HTML-страницы (например, страницы ошибок или авторизации Wi-Fi)
    if (/^<!doctype\s+html/i.test(trimmed) || /^<html/i.test(trimmed)) {
      return null;
    }

    return text;
  } catch {
    return null;
  }
}

export function ContentProvider({ children }: { readonly children: React.ReactNode }) {
  const [content, setContent] = useState<ContentMap>(FALLBACK_CONTENT);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncError, setLastSyncError] = useState<string | null>(null);

  const syncFromGitHub = useCallback(async (): Promise<boolean> => {
    setIsSyncing(true);
    setLastSyncError(null);

    try {
      const [grammar, pronunciation, proverbs, idioms] = await Promise.all([
        fetchCategoryMd('grammar'),
        fetchCategoryMd('pronunciation'),
        fetchCategoryMd('proverbs'),
        fetchCategoryMd('idioms'),
      ]);

      if (!grammar && !pronunciation && !proverbs && !idioms) {
        setLastSyncError('Не удалось загрузить файлы из репозитория или нет сети');
        setIsSyncing(false);
        return false;
      }

      setContent((prev) => {
        const next: ContentMap = {
          grammar: grammar ?? prev.grammar,
          pronunciation: pronunciation ?? prev.pronunciation,
          proverbs: proverbs ?? prev.proverbs,
          idioms: idioms ?? prev.idioms,
        };
        const now = new Date().toLocaleString('ru-RU', {
          day: '2-digit',
          month: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        });
        setUpdatedAt(now);
        const toSave: StoredCloudData = { content: next, updatedAt: now };
        void AsyncStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(toSave));
        return next;
      });

      setIsSyncing(false);
      return true;
    } catch {
      setLastSyncError('Ошибка синхронизации с GitHub');
      setIsSyncing(false);
      return false;
    }
  }, []);

  useEffect(() => {
    void AsyncStorage.getItem(CONTENT_STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as StoredCloudData;
          if (parsed.content) {
            setContent({ ...FALLBACK_CONTENT, ...parsed.content });
            setUpdatedAt(parsed.updatedAt ?? null);
          }
        } catch {
          // Игнорируем повреждённый кэш
        }
      }
      void syncFromGitHub();
    });
  }, [syncFromGitHub]);

  const value = useMemo(
    () => ({ content, updatedAt, isSyncing, lastSyncError, syncFromGitHub }),
    [content, updatedAt, isSyncing, lastSyncError, syncFromGitHub]
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent(): ContentContextValue {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error('useContent must be used inside ContentProvider');
  }
  return ctx;
}
