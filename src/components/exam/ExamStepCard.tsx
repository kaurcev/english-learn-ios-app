import React, { useState, useMemo } from 'react';
import * as Haptics from 'expo-haptics';
import { VStack, HStack, Text, Button, Spacer, Image } from '@expo/ui/swift-ui';
import {
  foregroundStyle,
  font,
  padding,
  background,
  cornerRadius,
  buttonStyle,
  frame,
} from '@expo/ui/swift-ui/modifiers';
import { QuizTask, QuizOption, WordToken } from '../../utils/markdownParser';
import { InputTaskView } from '../quiz/InputTaskView';
import { ChoiceOptionButton } from '../quiz/ChoiceOptionButton';

interface ExamStepCardProps {
  readonly stepIndex: number;
  readonly task: QuizTask;
  readonly isSolved: boolean;
  readonly onMistake: () => void;
  readonly onSolved: () => void;
  readonly onSpeak: (phrase: string) => void;
}

function getArrangePhraseColor(
  selectedCount: number,
  totalCount: number,
  isSolved: boolean
): string {
  if (selectedCount === 0) return '#8E8E93';
  if (isSolved) return '#34C759';
  if (selectedCount === totalCount) return '#FF3B30';
  return '#007AFF';
}

function shuffleWithSeed<T>(items: readonly T[], seed: number): T[] {
  const copy = [...items];
  let currentSeed = seed;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    currentSeed = (currentSeed * 1664525 + 1013904223) % 4294967296;
    const j = currentSeed % (i + 1);
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

export function ExamStepCard({
  stepIndex,
  task,
  isSolved,
  onMistake,
  onSolved,
  onSpeak,
}: ExamStepCardProps) {
  const [shuffleSeed] = useState(() => Date.now() + stepIndex * 997);
  const [pickedOptionId, setPickedOptionId] = useState<string | null>(null);
  const [selectedTokens, setSelectedTokens] = useState<WordToken[]>([]);

  const shuffledOptions = useMemo(() => {
    if (task.kind !== 'choice') return [];
    return shuffleWithSeed(task.options, shuffleSeed);
  }, [task, shuffleSeed]);

  const shuffledArrangeTokens = useMemo(() => {
    if (task.kind !== 'arrange') return [];
    return shuffleWithSeed(task.shuffledTokens, shuffleSeed);
  }, [task, shuffleSeed]);

  const handleSelectOption = (option: QuizOption) => {
    if (isSolved || pickedOptionId === option.id) return;

    setPickedOptionId(option.id);
    void Haptics.notificationAsync(
      option.isCorrect
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error
    );

    if (option.isCorrect) {
      onSolved();
    } else {
      onMistake();
    }
  };

  const handlePickToken = (token: WordToken) => {
    if (isSolved || task.kind !== 'arrange') return;
    if (selectedTokens.some((t) => t.id === token.id)) return;

    const updated = [...selectedTokens, token];
    setSelectedTokens(updated);
    void Haptics.selectionAsync();

    if (updated.length === shuffledArrangeTokens.length) {
      const isRight = updated.map((t) => t.word).join(' ') === task.targetSentence;
      void Haptics.notificationAsync(
        isRight
          ? Haptics.NotificationFeedbackType.Success
          : Haptics.NotificationFeedbackType.Error
      );

      if (isRight) {
        onSpeak(task.targetSentence);
        onSolved();
      } else {
        onMistake();
      }
    }
  };

  const handleClearTokens = () => {
    if (isSolved) return;
    setSelectedTokens([]);
    void Haptics.selectionAsync();
  };

  if (task.kind === 'choice') {
    return (
      <VStack alignment="leading" spacing={16}>
        <VStack
          alignment="leading"
          spacing={6}
          modifiers={[
            padding({ horizontal: 16, vertical: 18 }),
            frame({ maxWidth: Infinity, alignment: 'leading' }),
            background({ type: 'material', material: 'regular' }),
            cornerRadius(16),
          ]}
        >
          <Text
            modifiers={[
              font({ textStyle: 'caption', weight: 'semibold' }),
              foregroundStyle({ type: 'hierarchical', style: 'secondary' }),
            ]}
          >
            Выберите правильный ответ
          </Text>
          <Text modifiers={[font({ textStyle: 'title3', weight: 'bold' })]}>
            {task.question}
          </Text>
        </VStack>

        <VStack alignment="leading" spacing={10}>
          {shuffledOptions.map((opt, optIdx) => (
            <ChoiceOptionButton
              key={opt.id}
              index={optIdx}
              text={opt.text}
              isPicked={pickedOptionId === opt.id}
              isCorrect={opt.isCorrect}
              onPress={() => handleSelectOption(opt)}
            />
          ))}
        </VStack>
      </VStack>
    );
  }

  if (task.kind === 'arrange') {
    return (
      <VStack alignment="leading" spacing={16}>
        <VStack
          alignment="leading"
          spacing={12}
          modifiers={[
            padding({ horizontal: 16, vertical: 18 }),
            frame({ maxWidth: Infinity, alignment: 'leading' }),
            background({ type: 'material', material: 'regular' }),
            cornerRadius(16),
          ]}
        >
          <Text
            modifiers={[
              font({ textStyle: 'caption', weight: 'semibold' }),
              foregroundStyle({ type: 'hierarchical', style: 'secondary' }),
            ]}
          >
            Соберите фразу по порядку
          </Text>

          <Text modifiers={[font({ textStyle: 'title3', weight: 'bold' })]}>
            «{task.translation}»
          </Text>

          <HStack modifiers={[padding({ top: 4 })]}>
            <Text
              modifiers={[
                font({ textStyle: 'body', weight: 'semibold' }),
                foregroundStyle(
                  getArrangePhraseColor(
                    selectedTokens.length,
                    shuffledArrangeTokens.length,
                    isSolved
                  )
                ),
              ]}
            >
              {selectedTokens.length > 0
                ? selectedTokens.map((t) => t.word).join(' ')
                : 'Нажимайте на слова ниже'}
            </Text>
            <Spacer />
            {selectedTokens.length > 0 && !isSolved && (
              <Button modifiers={[buttonStyle('borderless')]} onPress={handleClearTokens}>
                <Image
                  systemName="arrow.counterclockwise.circle.fill"
                  modifiers={[foregroundStyle('#8E8E93')]}
                />
              </Button>
            )}
            {isSolved && (
              <Image
                systemName="checkmark.circle.fill"
                modifiers={[foregroundStyle('#34C759')]}
              />
            )}
          </HStack>
        </VStack>

        <VStack alignment="leading" spacing={10}>
          {shuffledArrangeTokens.map((token) => {
            const used = selectedTokens.some((t) => t.id === token.id);
            return (
              <Button
                key={token.id}
                modifiers={[buttonStyle(used ? 'borderless' : 'bordered')]}
                onPress={() => handlePickToken(token)}
              >
                <HStack modifiers={[padding({ vertical: 4, horizontal: 4 })]}>
                  <Text
                    modifiers={[
                      font({ textStyle: 'body', weight: used ? 'regular' : 'medium' }),
                      foregroundStyle(
                        used
                          ? { type: 'hierarchical', style: 'tertiary' }
                          : { type: 'hierarchical', style: 'primary' }
                      ),
                    ]}
                  >
                    {token.word}
                  </Text>
                  <Spacer />
                  {used && (
                    <Image
                      systemName="checkmark"
                      modifiers={[foregroundStyle({ type: 'hierarchical', style: 'tertiary' })]}
                    />
                  )}
                </HStack>
              </Button>
            );
          })}
        </VStack>
      </VStack>
    );
  }

  return (
    <VStack
      alignment="leading"
      spacing={14}
      modifiers={[
        padding({ horizontal: 16, vertical: 16 }),
        frame({ maxWidth: Infinity, alignment: 'leading' }),
        background({ type: 'material', material: 'regular' }),
        cornerRadius(16),
      ]}
    >
      <InputTaskView
        index={stepIndex}
        task={task}
        isSolved={isSolved}
        onSubmitResult={(isCorrect) => {
          if (isCorrect) {
            onSolved();
          } else {
            onMistake();
          }
        }}
        onSpeak={onSpeak}
      />
    </VStack>
  );
}
