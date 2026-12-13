import React from 'react';
import { Image as RNImage } from 'react-native';
import {
  VStack,
  HStack,
  Text,
  Button,
  Spacer,
  Image,
  Divider,
  NavigationLink,
  Label,
} from '@expo/ui/swift-ui';
import {
  foregroundStyle,
  font,
  padding,
  buttonStyle,
  tint,
} from '@expo/ui/swift-ui/modifiers';
import { ParsedBlock } from '../../utils/markdownParser';
import { ExampleRow } from '../ExampleRow';
import { NextTopicTarget } from '../ArticleViewer';

interface TheoryStepViewProps {
  readonly title: string;
  readonly blocks: readonly ParsedBlock[];
  readonly hasQuiz: boolean;
  readonly alreadyDone: boolean;
  readonly recordingBlockId: string | null;
  readonly nextTopic?: NextTopicTarget;
  readonly onSpeak: (phrase: string) => void;
  readonly onToggleRecord: (blockId: string) => void;
  readonly onStartPractice: () => void;
  readonly onCompleteWithoutQuiz: () => void;
}

export function TheoryStepView({
  title,
  blocks,
  hasQuiz,
  alreadyDone,
  recordingBlockId,
  nextTopic,
  onSpeak,
  onToggleRecord,
  onStartPractice,
  onCompleteWithoutQuiz,
}: TheoryStepViewProps) {
  return (
    <VStack alignment="leading" spacing={14}>
      <Text modifiers={[font({ textStyle: 'title2', weight: 'bold' })]}>
        {title}
      </Text>

      {blocks.map((block) => {
        if (block.type === 'heading') {
          return (
            <Text
              key={block.id}
              modifiers={[font({ textStyle: 'title3', weight: 'semibold' }), padding({ top: 8 })]}
            >
              {block.text}
            </Text>
          );
        }

        if (block.type === 'example') {
          return (
            <ExampleRow
              key={block.id}
              en={block.en}
              isRecording={recordingBlockId === block.id}
              onSpeak={() => onSpeak(block.en)}
              onToggleRecord={() => onToggleRecord(block.id)}
            />
          );
        }

        if (block.type === 'image') {
          return (
            <VStack key={block.id} alignment="leading" spacing={6} modifiers={[padding({ vertical: 4 })]}>
              <RNImage
                source={{ uri: block.url }}
                style={{ width: '100%', height: 220, borderRadius: 12 }}
                resizeMode="contain"
              />
              {block.alt.length > 0 && (
                <Text
                  modifiers={[
                    font({ textStyle: 'caption' }),
                    foregroundStyle({ type: 'hierarchical', style: 'secondary' }),
                  ]}
                >
                  {block.alt}
                </Text>
              )}
            </VStack>
          );
        }

        return (
          <Text key={block.id} modifiers={[font({ textStyle: 'body' })]}>
            {block.text}
          </Text>
        );
      })}

      <VStack spacing={12} modifiers={[padding({ top: 12 })]}>
        <Divider />

        {hasQuiz ? (
          <Button
            modifiers={[buttonStyle('borderedProminent'), tint('#007AFF')]}
            onPress={onStartPractice}
          >
            <HStack>
              <Spacer />
              <Text modifiers={[foregroundStyle('white'), font({ weight: 'semibold' })]}>
                Перейти к проверке знаний
              </Text>
              <Image
                systemName="arrow.right"
                modifiers={[foregroundStyle('white'), font({ weight: 'semibold' })]}
              />
              <Spacer />
            </HStack>
          </Button>
        ) : (
          <Button
            modifiers={[
              buttonStyle(alreadyDone ? 'bordered' : 'borderedProminent'),
              tint(alreadyDone ? '#34C759' : '#007AFF'),
            ]}
            onPress={onCompleteWithoutQuiz}
          >
            <HStack>
              <Spacer />
              <Image
                systemName={alreadyDone ? 'checkmark.circle.fill' : 'checkmark'}
                modifiers={alreadyDone ? [] : [foregroundStyle('white')]}
              />
              <Text modifiers={alreadyDone ? [] : [foregroundStyle('white'), font({ weight: 'semibold' })]}>
                {alreadyDone ? 'Тема пройдена' : 'Отметить тему пройденной'}
              </Text>
              <Spacer />
            </HStack>
          </Button>
        )}

        {nextTopic && (
          <VStack alignment="leading" spacing={6} modifiers={[padding({ top: 4 })]}>
            <NavigationLink value={nextTopic.id}>
              <Label title={`Следующая тема: ${nextTopic.title}`} systemImage="arrow.right.circle" />
            </NavigationLink>
          </VStack>
        )}
      </VStack>
    </VStack>
  );
}
