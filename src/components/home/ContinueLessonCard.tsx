import React from 'react';
import { VStack, HStack, Text, Image, NavigationLink } from '@expo/ui/swift-ui';
import {
  foregroundStyle,
  font,
  padding,
  background,
  cornerRadius,
  frame,
} from '@expo/ui/swift-ui/modifiers';

export interface NextLessonTarget {
  readonly id: string;
  readonly title: string;
  readonly categoryTitle: string;
  readonly color: string;
}

interface ContinueLessonCardProps {
  readonly nextLesson: NextLessonTarget | null;
}

export function ContinueLessonCard({ nextLesson }: ContinueLessonCardProps) {
  const destination = nextLesson ? nextLesson.id : 'global-exam';
  const eyebrow = nextLesson ? `Продолжить • ${nextLesson.categoryTitle}` : 'Курс пройден';
  const mainTitle = nextLesson ? nextLesson.title : 'Итоговая проверка знаний';
  const accentColor = nextLesson ? nextLesson.color : '#34C759';

  return (
    <NavigationLink value={destination}>
      <HStack spacing={14} modifiers={[padding({ vertical: 4 })]}>
        <VStack
          modifiers={[
            frame({ width: 44, height: 44 }),
            background(accentColor),
            cornerRadius(12),
          ]}
        >
          <Image
            systemName={nextLesson ? 'play.fill' : 'checkmark.seal.fill'}
            modifiers={[
              font({ textStyle: 'headline', weight: 'bold' }),
              foregroundStyle('white'),
            ]}
          />
        </VStack>

        <VStack alignment="leading" spacing={3}>
          <Text
            modifiers={[
              font({ textStyle: 'caption', weight: 'semibold' }),
              foregroundStyle(accentColor),
            ]}
          >
            {eyebrow}
          </Text>
          <Text
            modifiers={[
              font({ textStyle: 'headline', weight: 'semibold' }),
              foregroundStyle({ type: 'hierarchical', style: 'primary' }),
            ]}
          >
            {mainTitle}
          </Text>
        </VStack>
      </HStack>
    </NavigationLink>
  );
}

