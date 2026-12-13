import React from 'react';
import { Label } from '@expo/ui/swift-ui';
import { CategoryId } from '../store/content';

export type SFSymbolName = NonNullable<React.ComponentProps<typeof Label>['systemImage']>;

export interface CategoryMeta {
  readonly id: CategoryId;
  readonly title: string;
  readonly subtitle: string;
  readonly icon: SFSymbolName;
  readonly color: string;
}

export const CATEGORY_META: readonly CategoryMeta[] = [
  {
    id: 'grammar',
    title: 'Грамматика',
    subtitle: 'Времена, глаголы и структура фраз',
    icon: 'book.fill',
    color: '#007AFF',
  },
  {
    id: 'pronunciation',
    title: 'Произношение',
    subtitle: 'Фонетика, звуки и практика речи',
    icon: 'waveform',
    color: '#AF52DE',
  },
  {
    id: 'proverbs',
    title: 'Пословицы',
    subtitle: 'Народная мудрость и устойчивые фразы',
    icon: 'quote.bubble.fill',
    color: '#FF9500',
  },
  {
    id: 'idioms',
    title: 'Идиомы',
    subtitle: 'Живой разговорный английский',
    icon: 'text.bubble.fill',
    color: '#34C759',
  },
];
