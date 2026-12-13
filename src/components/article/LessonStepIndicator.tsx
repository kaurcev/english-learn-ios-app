import React from 'react';
import { VStack, HStack, Text, Spacer, Image, Button } from '@expo/ui/swift-ui';
import {
  foregroundStyle,
  font,
  padding,
  background,
  cornerRadius,
  buttonStyle,
  frame,
} from '@expo/ui/swift-ui/modifiers';

interface LessonStepIndicatorProps {
  /** 0 = Теория, 1..N = Задания теста */
  readonly activeStep: number;
  readonly totalQuizTasks: number;
  readonly solvedTaskIndices: readonly number[];
  readonly onSelectStep: (step: number) => void;
}

function formatStepCounter(activeStep: number, totalQuizTasks: number): string {
  if (totalQuizTasks === 0) return 'Теория';
  if (activeStep === 0) return `Шаг 1 из ${totalQuizTasks + 1}`;
  return `Задание ${activeStep} из ${totalQuizTasks}`;
}

export function LessonStepIndicator({
  activeStep,
  totalQuizTasks,
  solvedTaskIndices,
  onSelectStep,
}: LessonStepIndicatorProps) {
  const isTheory = activeStep === 0;
  const stageBadge = isTheory ? 'ОБУЧЕНИЕ • ТЕОРИЯ' : 'ПРАКТИКА • ТЕСТИРОВАНИЕ';
  const stepCounter = formatStepCounter(activeStep, totalQuizTasks);

  const steps = Array.from({ length: totalQuizTasks + 1 }, (_, idx) => idx);

  return (
    <VStack
      alignment="leading"
      spacing={10}
      modifiers={[
        padding({ horizontal: 14, vertical: 12 }),
        background({ type: 'material', material: 'regular' }),
        cornerRadius(14),
      ]}
    >
      <HStack>
        <HStack spacing={6}>
          <Image
            systemName={isTheory ? 'book.fill' : 'checkmark.seal.fill'}
            modifiers={[
              font({ textStyle: 'caption', weight: 'bold' }),
              foregroundStyle(isTheory ? '#007AFF' : '#AF52DE'),
            ]}
          />
          <Text
            modifiers={[
              font({ textStyle: 'caption2', weight: 'bold' }),
              foregroundStyle(isTheory ? '#007AFF' : '#AF52DE'),
            ]}
          >
            {stageBadge}
          </Text>
        </HStack>

        <Spacer />

        <Text
          modifiers={[
            font({ textStyle: 'caption', weight: 'semibold' }),
            foregroundStyle({ type: 'hierarchical', style: 'secondary' }),
          ]}
        >
          {stepCounter}
        </Text>
      </HStack>

      {totalQuizTasks > 0 && (
        <HStack spacing={6}>
          {steps.map((stepIdx) => {
            const isCurrent = stepIdx === activeStep;
            const isDone =
              stepIdx === 0
                ? activeStep > 0 || solvedTaskIndices.length > 0
                : solvedTaskIndices.includes(stepIdx - 1);

            let dotColor = '#8E8E93';
            if (isCurrent) {
              dotColor = stepIdx === 0 ? '#007AFF' : '#AF52DE';
            } else if (isDone) {
              dotColor = '#34C759';
            }

            return (
              <Button
                key={`lesson-dot-${stepIdx}`}
                modifiers={[buttonStyle('plain')]}
                onPress={() => onSelectStep(stepIdx)}
              >
                <VStack
                  modifiers={[
                    frame({ width: isCurrent ? 26 : 10, height: 8 }),
                    background(dotColor),
                    cornerRadius(4),
                  ]}
                >
                  <Spacer />
                </VStack>
              </Button>
            );
          })}
          <Spacer />
        </HStack>
      )}
    </VStack>
  );
}
