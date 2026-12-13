import React from 'react';
import { VStack, HStack, Text, Button, Spacer, Image, Divider } from '@expo/ui/swift-ui';
import {
  foregroundStyle,
  font,
  padding,
  background,
  cornerRadius,
  buttonStyle,
  tint,
  frame,
} from '@expo/ui/swift-ui/modifiers';

interface ExamSummaryViewProps {
  readonly totalTasks: number;
  readonly firstTryCorrect: number;
  readonly maxCombo: number;
  readonly earnedXp: number;
  readonly onRestart: () => void;
}

export function ExamSummaryView({
  totalTasks,
  firstTryCorrect,
  maxCombo,
  earnedXp,
  onRestart,
}: ExamSummaryViewProps) {
  const accuracy = totalTasks > 0 ? Math.round((firstTryCorrect / totalTasks) * 100) : 100;

  return (
    <VStack alignment="leading" spacing={18}>
      <VStack
        alignment="leading"
        spacing={12}
        modifiers={[
          padding({ horizontal: 16, vertical: 18 }),
          background({ type: 'material', material: 'regular' }),
          cornerRadius(16),
        ]}
      >
        <HStack spacing={12}>
          <VStack
            modifiers={[
              frame({ width: 48, height: 48 }),
              background('#34C759'),
              cornerRadius(12),
            ]}
          >
            <Image
              systemName="trophy.fill"
              modifiers={[
                font({ textStyle: 'title3', weight: 'bold' }),
                foregroundStyle('white'),
              ]}
            />
          </VStack>

          <VStack alignment="leading" spacing={2}>
            <Text modifiers={[font({ textStyle: 'title3', weight: 'bold' })]}>
              Тест завершён!
            </Text>
            <Text
              modifiers={[
                font({ textStyle: 'subheadline' }),
                foregroundStyle({ type: 'hierarchical', style: 'secondary' }),
              ]}
            >
              Начислено +{earnedXp} XP в копилку
            </Text>
          </VStack>
        </HStack>

        <Divider />

        <HStack>
          <VStack alignment="leading" spacing={2}>
            <Text
              modifiers={[
                font({ textStyle: 'caption' }),
                foregroundStyle({ type: 'hierarchical', style: 'secondary' }),
              ]}
            >
              Точность с 1-й попытки
            </Text>
            <Text modifiers={[font({ textStyle: 'headline', weight: 'bold' })]}>
              {accuracy}% ({firstTryCorrect}/{totalTasks})
            </Text>
          </VStack>

          <Spacer />

          <VStack alignment="leading" spacing={2}>
            <Text
              modifiers={[
                font({ textStyle: 'caption' }),
                foregroundStyle({ type: 'hierarchical', style: 'secondary' }),
              ]}
            >
              Лучшая серия
            </Text>
            <Text modifiers={[font({ textStyle: 'headline', weight: 'bold' })]}>
              {maxCombo} подряд
            </Text>
          </VStack>
        </HStack>
      </VStack>

      <Button
        modifiers={[buttonStyle('borderedProminent'), tint('#007AFF')]}
        onPress={onRestart}
      >
        <HStack>
          <Spacer />
          <Image
            systemName="arrow.clockwise"
            modifiers={[foregroundStyle('white'), font({ weight: 'semibold' })]}
          />
          <Text modifiers={[foregroundStyle('white'), font({ weight: 'semibold' })]}>
            Пройти новый вариант
          </Text>
          <Spacer />
        </HStack>
      </Button>
    </VStack>
  );
}
