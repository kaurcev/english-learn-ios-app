import React from 'react';
import {
  VStack,
  HStack,
  Text,
  Button,
  Spacer,
  Image,
  Divider,
  NavigationLink,
} from '@expo/ui/swift-ui';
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
import { NextTopicTarget } from '../ArticleViewer';

interface LessonCompleteViewProps {
  readonly title: string;
  readonly earnedXp: number;
  readonly nextTopic?: NextTopicTarget;
  readonly onReviewTheory: () => void;
}

export function LessonCompleteView({
  title,
  earnedXp,
  nextTopic,
  onReviewTheory,
}: LessonCompleteViewProps) {
  return (
    <VStack alignment="leading" spacing={16}>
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
              systemName="checkmark.seal.fill"
              modifiers={[
                font({ textStyle: 'title3', weight: 'bold' }),
                foregroundStyle('white'),
              ]}
            />
          </VStack>

          <VStack alignment="leading" spacing={2}>
            <Text modifiers={[font({ textStyle: 'title3', weight: 'bold' })]}>
              Тема пройдена!
            </Text>
            <Text
              modifiers={[
                font({ textStyle: 'subheadline' }),
                foregroundStyle({ type: 'hierarchical', style: 'secondary' }),
              ]}
            >
              Начислено +{earnedXp} XP
            </Text>
          </VStack>
        </HStack>

        <Divider />

        <Text
          modifiers={[
            font({ textStyle: 'subheadline' }),
            foregroundStyle({ type: 'hierarchical', style: 'secondary' }),
          ]}
        >
          Вы успешно изучили материал «{title}» и закрепили его на практике.
        </Text>
      </VStack>

      {nextTopic && (
        <NavigationLink value={nextTopic.id}>
          <HStack
            spacing={12}
            modifiers={[
              padding({ horizontal: 16, vertical: 14 }),
              frame({ maxWidth: Infinity, alignment: 'leading' }),
              background('#007AFF'),
              cornerRadius(14),
            ]}
          >
            <VStack alignment="leading" spacing={2}>
              <Text
                modifiers={[
                  font({ textStyle: 'caption2', weight: 'bold' }),
                  foregroundStyle('rgba(255, 255, 255, 0.85)'),
                ]}
              >
                СЛЕДУЮЩАЯ ТЕМА
              </Text>
              <Text
                modifiers={[
                  font({ textStyle: 'headline', weight: 'bold' }),
                  foregroundStyle('white'),
                ]}
              >
                {nextTopic.title}
              </Text>
            </VStack>
            <Spacer />
            <Image
              systemName="arrow.right.circle.fill"
              modifiers={[font({ textStyle: 'title3' }), foregroundStyle('white')]}
            />
          </HStack>
        </NavigationLink>
      )}

      <Button
        modifiers={[buttonStyle('bordered'), tint('#007AFF')]}
        onPress={onReviewTheory}
      >
        <HStack>
          <Spacer />
          <Image systemName="book" />
          <Text modifiers={[font({ weight: 'medium' })]}>
            Вернуться к материалу урока
          </Text>
          <Spacer />
        </HStack>
      </Button>
    </VStack>
  );
}
