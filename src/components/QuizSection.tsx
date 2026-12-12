import React, { useState, useMemo } from 'react';
import * as Haptics from 'expo-haptics';
import { VStack, HStack, Text, Button, Spacer, ProgressView, Image, Label, Divider } from '@expo/ui/swift-ui';
import { foregroundStyle, font, padding, buttonStyle, tint } from '@expo/ui/swift-ui/modifiers';
import { QuizTask, QuizOption, WordToken } from '../utils/markdownParser';

interface QuizSectionProps {
  readonly tasks: readonly QuizTask[];
  readonly onSpeak: (phrase: string) => void;
  readonly onAllSolved: () => void;
}

export function QuizSection({ tasks, onSpeak, onAllSolved }: QuizSectionProps) {
  const [choiceAnswers, setChoiceAnswers] = useState<Record<string, string>>({});
  const [arrangedTokens, setArrangedTokens] = useState<Record<string, WordToken[]>>({});
  const [combo, setCombo] = useState(0);
  const [notified, setNotified] = useState(false);

  const isTaskSolved = (
    task: QuizTask,
    choices: Record<string, string>,
    arranged: Record<string, WordToken[]>
  ): boolean => {
    if (task.kind === 'choice') {
      const pickedId = choices[task.id];
      return task.options.some((o) => o.id === pickedId && o.isCorrect);
    }
    const current = arranged[task.id] ?? [];
    return current.map((t) => t.word).join(' ') === task.targetSentence;
  };

  const solvedCount = useMemo(
    () => tasks.filter((t) => isTaskSolved(t, choiceAnswers, arrangedTokens)).length,
    [tasks, choiceAnswers, arrangedTokens]
  );

  const checkCompletion = (choices: Record<string, string>, arranged: Record<string, WordToken[]>) => {
    if (notified) return;
    if (tasks.every((t) => isTaskSolved(t, choices, arranged))) {
      setNotified(true);
      onAllSolved();
    }
  };

  const handleSelectOption = (questionId: string, option: QuizOption) => {
    const nextChoices = { ...choiceAnswers, [questionId]: option.id };
    setChoiceAnswers(nextChoices);

    const feedback = option.isCorrect
      ? Haptics.NotificationFeedbackType.Success
      : Haptics.NotificationFeedbackType.Error;
    void Haptics.notificationAsync(feedback);
    setCombo((prev) => (option.isCorrect ? prev + 1 : 0));

    checkCompletion(nextChoices, arrangedTokens);
  };

  const handlePickToken = (task: Extract<QuizTask, { kind: 'arrange' }>, token: WordToken) => {
    const current = arrangedTokens[task.id] ?? [];
    if (current.some((t) => t.id === token.id)) return;

    const updated = [...current, token];
    const nextArranged = { ...arrangedTokens, [task.id]: updated };
    setArrangedTokens(nextArranged);
    void Haptics.selectionAsync();

    if (updated.length === task.shuffledTokens.length) {
      const isRight = updated.map((t) => t.word).join(' ') === task.targetSentence;
      const feedback = isRight
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error;
      void Haptics.notificationAsync(feedback);
      setCombo((prev) => (isRight ? prev + 1 : 0));
      if (isRight) onSpeak(task.targetSentence);
    }

    checkCompletion(choiceAnswers, nextArranged);
  };

  const handleClearTokens = (taskId: string) => {
    setArrangedTokens((prev) => ({ ...prev, [taskId]: [] }));
    void Haptics.selectionAsync();
  };

  return (
    <VStack alignment="leading" spacing={14} modifiers={[padding({ top: 12 })]}>
      <Divider />

      <Text modifiers={[font({ textStyle: 'title3', weight: 'bold' })]}>
        Проверка знаний
      </Text>

      <VStack spacing={6}>
        <HStack>
          <Text modifiers={[font({ textStyle: 'caption', weight: 'semibold' })]}>
            Выполнено: {solvedCount} из {tasks.length}
          </Text>
          <Spacer />
          {combo >= 2 && (
            <Label title={`Серия: ${combo}`} systemImage="checkmark.seal.fill" />
          )}
        </HStack>
        <ProgressView value={tasks.length > 0 ? solvedCount / tasks.length : 0} />
      </VStack>

      {tasks.map((task, idx) => {
        if (task.kind === 'choice') {
          const pickedOptionId = choiceAnswers[task.id];
          return (
            <VStack key={task.id} alignment="leading" spacing={8} modifiers={[padding({ vertical: 4 })]}>
              <Text modifiers={[font({ textStyle: 'headline' })]}>
                {idx + 1}. {task.question}
              </Text>
              {task.options.map((opt) => {
                const isPicked = pickedOptionId === opt.id;
                let buttonTint: string | undefined;
                if (isPicked) buttonTint = opt.isCorrect ? 'green' : 'red';

                return (
                  <Button
                    key={opt.id}
                    modifiers={[
                      buttonStyle(isPicked ? 'borderedProminent' : 'bordered'),
                      ...(buttonTint ? [tint(buttonTint)] : []),
                    ]}
                    onPress={() => handleSelectOption(task.id, opt)}
                  >
                    <HStack>
                      <Text modifiers={isPicked ? [foregroundStyle('white')] : []}>{opt.text}</Text>
                      <Spacer />
                      {isPicked && (
                        <Image
                          systemName={opt.isCorrect ? 'checkmark.circle.fill' : 'xmark.circle.fill'}
                          modifiers={[foregroundStyle('white')]}
                        />
                      )}
                    </HStack>
                  </Button>
                );
              })}
            </VStack>
          );
        }

        const selected = arrangedTokens[task.id] ?? [];
        const isFull = selected.length === task.shuffledTokens.length;
        const isSentenceRight = isFull && selected.map((t) => t.word).join(' ') === task.targetSentence;

        let sentenceColor = '#007AFF';
        if (isFull) sentenceColor = isSentenceRight ? '#34C759' : '#FF3B30';

        return (
          <VStack key={task.id} alignment="leading" spacing={8} modifiers={[padding({ vertical: 4 })]}>
            <Text modifiers={[font({ textStyle: 'headline' })]}>
              {idx + 1}. Соберите фразу: «{task.translation}»
            </Text>

            <HStack modifiers={[padding({ vertical: 4 })]}>
              <Text
                modifiers={[
                  font({ textStyle: 'body', weight: 'semibold' }),
                  foregroundStyle(selected.length > 0 ? sentenceColor : '#8E8E93'),
                ]}
              >
                {selected.length > 0 ? selected.map((t) => t.word).join(' ') : 'Выберите слова ниже по порядку'}
              </Text>
              <Spacer />
              {selected.length > 0 && !isSentenceRight && (
                <Button modifiers={[buttonStyle('borderless')]} onPress={() => handleClearTokens(task.id)}>
                  <Image systemName="arrow.counterclockwise.circle.fill" modifiers={[foregroundStyle('#8E8E93')]} />
                </Button>
              )}
              {isSentenceRight && (
                <Image systemName="checkmark.circle.fill" modifiers={[foregroundStyle('#34C759')]} />
              )}
            </HStack>

            {task.shuffledTokens.map((token) => {
              const used = selected.some((t) => t.id === token.id);
              return (
                <Button
                  key={token.id}
                  modifiers={[buttonStyle(used ? 'plain' : 'bordered')]}
                  onPress={() => handlePickToken(task, token)}
                >
                  <HStack>
                    <Text modifiers={used ? [foregroundStyle('#8E8E93')] : []}>{token.word}</Text>
                    <Spacer />
                    {used && <Image systemName="checkmark" modifiers={[foregroundStyle('#8E8E93')]} />}
                  </HStack>
                </Button>
              );
            })}
          </VStack>
        );
      })}
    </VStack>
  );
}
