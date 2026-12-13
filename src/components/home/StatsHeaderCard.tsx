import React from 'react';
import { VStack, HStack, Text, Spacer, Image, Gauge, Divider } from '@expo/ui/swift-ui';
import {
  foregroundStyle,
  font,
  padding,
  background,
  cornerRadius,
  gaugeStyle,
  tint,
} from '@expo/ui/swift-ui/modifiers';
import { DAILY_GOAL_XP } from '../../store/progress';

interface StatsHeaderCardProps {
  readonly streak: number;
  readonly xp: number;
  readonly dailyXp: number;
}

function formatDaysCount(count: number): string {
  const mod100 = count % 100;
  if (mod100 >= 11 && mod100 <= 14) return `${count} дней`;

  const mod10 = count % 10;
  if (mod10 === 1) return `${count} день`;
  if (mod10 >= 2 && mod10 <= 4) return `${count} дня`;
  return `${count} дней`;
}

export function StatsHeaderCard({ streak, xp, dailyXp }: StatsHeaderCardProps) {
  const dailyRatio = Math.min(1, dailyXp / DAILY_GOAL_XP);
  const goalReached = dailyXp >= DAILY_GOAL_XP;

  return (
    <VStack
      alignment="leading"
      spacing={12}
      modifiers={[
        padding({ horizontal: 16, vertical: 14 }),
        background({ type: 'material', material: 'regular' }),
        cornerRadius(16),
      ]}
    >
      <HStack>
        <HStack spacing={10}>
          <Image
            systemName="flame.fill"
            modifiers={[
              font({ textStyle: 'title2' }),
              foregroundStyle(streak > 0 ? '#FF9500' : '#8E8E93'),
            ]}
          />
          <VStack alignment="leading" spacing={1}>
            <Text modifiers={[font({ textStyle: 'headline', weight: 'bold' })]}>
              {formatDaysCount(streak)}
            </Text>
            <Text
              modifiers={[
                font({ textStyle: 'caption' }),
                foregroundStyle({ type: 'hierarchical', style: 'secondary' }),
              ]}
            >
              Серия подряд
            </Text>
          </VStack>
        </HStack>

        <Spacer />

        <HStack spacing={10}>
          <Image
            systemName="star.fill"
            modifiers={[font({ textStyle: 'title2' }), foregroundStyle('#FFCC00')]}
          />
          <VStack alignment="leading" spacing={1}>
            <Text modifiers={[font({ textStyle: 'headline', weight: 'bold' })]}>
              {xp} XP
            </Text>
            <Text
              modifiers={[
                font({ textStyle: 'caption' }),
                foregroundStyle({ type: 'hierarchical', style: 'secondary' }),
              ]}
            >
              Всего баллов
            </Text>
          </VStack>
        </HStack>
      </HStack>

      <Divider />

      <Gauge
        value={dailyRatio}
        currentValueLabel={
          <Text
            modifiers={[
              font({ textStyle: 'caption', weight: 'semibold' }),
              foregroundStyle(goalReached ? '#34C759' : '#007AFF'),
            ]}
          >
            {dailyXp}/{DAILY_GOAL_XP} XP
          </Text>
        }
        modifiers={[gaugeStyle('linearCapacity'), tint(goalReached ? '#34C759' : '#007AFF')]}
      >
        <Text modifiers={[font({ textStyle: 'subheadline', weight: 'medium' })]}>
          {goalReached ? 'Дневная цель выполнена' : 'Цель на сегодня'}
        </Text>
      </Gauge>
    </VStack>
  );
}
