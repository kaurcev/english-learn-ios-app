import React, { useState, useEffect } from 'react';
import * as Haptics from 'expo-haptics';
import {
  VStack,
  HStack,
  Text,
  Button,
  Spacer,
  Image,
  TextField,
  useNativeState,
} from '@expo/ui/swift-ui';
import {
  foregroundStyle,
  font,
  padding,
  buttonStyle,
  tint,
  textFieldStyle,
  autocorrectionDisabled,
  textInputAutocapitalization,
} from '@expo/ui/swift-ui/modifiers';
import { QuizTask, normalizeAnswerText } from '../../utils/markdownParser';

type InputTask = Extract<QuizTask, { kind: 'input' }>;

interface InputTaskViewProps {
  readonly index: number;
  readonly task: InputTask;
  readonly isSolved: boolean;
  readonly onSubmitResult: (isCorrect: boolean) => void;
  readonly onSpeak: (phrase: string) => void;
}

export function InputTaskView({
  index,
  task,
  isSolved,
  onSubmitResult,
  onSpeak,
}: InputTaskViewProps) {
  const inputState = useNativeState('');
  const [textValue, setTextValue] = useState('');
  const [hasError, setHasError] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      if (inputState.value !== textValue) {
        setTextValue(inputState.value);
        if (hasError) setHasError(false);
      }
    }, 100);
    return () => clearInterval(interval);
  }, [inputState, textValue, hasError]);

  const handleCheck = () => {
    if (isSolved) return;
    const normalized = normalizeAnswerText(inputState.value);
    if (!normalized) return;

    const isRight = task.acceptedAnswers.includes(normalized);
    setHasError(!isRight);

    void Haptics.notificationAsync(
      isRight
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error
    );

    if (isRight) {
      onSpeak(task.displayAnswer);
    }

    onSubmitResult(isRight);
  };

  return (
    <VStack alignment="leading" spacing={8} modifiers={[padding({ vertical: 4 })]}>
      <Text modifiers={[font({ textStyle: 'headline' })]}>
        {index + 1}. {task.prompt}
      </Text>

      {isSolved ? (
        <HStack spacing={8} modifiers={[padding({ vertical: 4 })]}>
          <Image
            systemName="checkmark.circle.fill"
            modifiers={[foregroundStyle('#34C759')]}
          />
          <Text
            modifiers={[
              font({ textStyle: 'body', weight: 'semibold' }),
              foregroundStyle('#34C759'),
            ]}
          >
            {task.displayAnswer}
          </Text>
          <Spacer />
          <Button
            modifiers={[buttonStyle('borderless'), tint('#007AFF')]}
            onPress={() => onSpeak(task.displayAnswer)}
          >
            <Image systemName="speaker.wave.2.fill" />
          </Button>
        </HStack>
      ) : (
        <VStack alignment="leading" spacing={8}>
          <TextField
            placeholder="Введите ответ на английском..."
            text={inputState}
            modifiers={[
              textFieldStyle('roundedBorder'),
              autocorrectionDisabled(true),
              textInputAutocapitalization('never'),
            ]}
          />

          {hasError && (
            <HStack>
              <Text
                modifiers={[
                  font({ textStyle: 'caption', weight: 'medium' }),
                  foregroundStyle('#FF3B30'),
                ]}
              >
                Неверно, попробуйте ещё раз
              </Text>
              <Spacer />
              {!showHint && (
                <Button
                  modifiers={[buttonStyle('plain'), tint('#007AFF')]}
                  onPress={() => setShowHint(true)}
                >
                  <Text modifiers={[font({ textStyle: 'caption' }), foregroundStyle('#007AFF')]}>
                    Показать ответ
                  </Text>
                </Button>
              )}
            </HStack>
          )}

          {showHint && (
            <Text
              modifiers={[
                font({ textStyle: 'caption' }),
                foregroundStyle({ type: 'hierarchical', style: 'secondary' }),
              ]}
            >
              Правильный ответ: {task.displayAnswer}
            </Text>
          )}

          <Button
            modifiers={[buttonStyle('borderedProminent'), tint('#007AFF')]}
            onPress={handleCheck}
          >
            <HStack>
              <Spacer />
              <Text modifiers={[foregroundStyle('white'), font({ weight: 'semibold' })]}>
                Проверить
              </Text>
              <Spacer />
            </HStack>
          </Button>
        </VStack>
      )}
    </VStack>
  );
}
