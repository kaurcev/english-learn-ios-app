import React, { useState, useMemo } from 'react';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import {
  ScrollView,
  VStack,
  HStack,
  Text,
  Button,
  Spacer,
  ProgressView,
  Image,
  ContentUnavailableView,
} from '@expo/ui/swift-ui';
import {
  navigationTitle,
  navigationBarTitleDisplayMode,
  foregroundStyle,
  font,
  padding,
  buttonStyle,
  tint,
} from '@expo/ui/swift-ui/modifiers';
import { parseCategoryArticles, QuizTask } from '../utils/markdownParser';
import { useProgress } from '../store/progress';
import { ExamStepCard } from './exam/ExamStepCard';
import { ExamSummaryView } from './exam/ExamSummaryView';

interface GlobalExamScreenProps {
  readonly allMarkdownFiles: readonly { prefix: string; content: string }[];
}

const EXAM_REWARD_XP = 50;

export function GlobalExamScreen({ allMarkdownFiles }: GlobalExamScreenProps) {
  const { completeTopic } = useProgress();

  const [seed, setSeed] = useState(1);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [stepSolved, setStepSolved] = useState(false);
  const [hadMistakeOnStep, setHadMistakeOnStep] = useState(false);

  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const examTasks = useMemo(() => {
    const collected: QuizTask[] = [];

    for (const file of allMarkdownFiles) {
      const articles = parseCategoryArticles(file.prefix, file.content);
      for (const item of articles) {
        collected.push(...item.parsed.tasks);
      }
    }

    const copy = [...collected];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = (seed * 13 + i * 7) % (i + 1);
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }

    return copy.slice(0, 10);
  }, [allMarkdownFiles, seed]);

  const speak = (phrase: string) => {
    const cleanEnglish = phrase.split('|')[0].trim();
    void Speech.stop();
    Speech.speak(cleanEnglish, { language: 'en-US', rate: 0.9 });
  };

  const handleStepMistake = () => {
    setHadMistakeOnStep(true);
    setCombo(0);
  };

  const handleStepSolved = () => {
    if (stepSolved) return;

    const nextCombo = combo + 1;
    setCombo(nextCombo);
    if (nextCombo > maxCombo) setMaxCombo(nextCombo);

    setStepSolved(true);
    if (!hadMistakeOnStep) {
      setFirstTryCorrect((prev) => prev + 1);
    }
  };

  const handleNextStep = () => {
    void Haptics.selectionAsync();

    if (currentIndex + 1 < examTasks.length) {
      setCurrentIndex((prev) => prev + 1);
      setStepSolved(false);
      setHadMistakeOnStep(false);
      return;
    }

    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    completeTopic(`exam-${seed}`, EXAM_REWARD_XP);
    setIsFinished(true);
  };

  const handleRestart = () => {
    void Haptics.selectionAsync();
    setSeed((prev) => prev + 1);
    setCurrentIndex(0);
    setStepSolved(false);
    setHadMistakeOnStep(false);
    setFirstTryCorrect(0);
    setCombo(0);
    setMaxCombo(0);
    setIsFinished(false);
  };

  const currentTask = examTasks[currentIndex];
  const currentStepProgress = stepSolved ? 1 : 0;
  const completedSteps = isFinished ? examTasks.length : currentIndex + currentStepProgress;
  const progressRatio = examTasks.length > 0 ? completedSteps / examTasks.length : 0;
  const isLastStep = currentIndex + 1 >= examTasks.length;

  const renderContent = () => {
    if (examTasks.length === 0) {
      return (
        <ContentUnavailableView
          title="Заданий пока нет"
          systemImage="checkmark.seal"
          description="Добавьте вопросы в разделы курса, чтобы пройти общий тест"
        />
      );
    }

    if (isFinished) {
      return (
        <ExamSummaryView
          totalTasks={examTasks.length}
          firstTryCorrect={firstTryCorrect}
          maxCombo={maxCombo}
          earnedXp={EXAM_REWARD_XP}
          onRestart={handleRestart}
        />
      );
    }

    return (
      <>
        <VStack spacing={8}>
          <HStack>
            <Text
              modifiers={[
                font({ textStyle: 'subheadline', weight: 'semibold' }),
                foregroundStyle({ type: 'hierarchical', style: 'secondary' }),
              ]}
            >
              Вопрос {currentIndex + 1} из {examTasks.length}
            </Text>

            <Spacer />

            {combo >= 2 && (
              <HStack spacing={4}>
                <Image
                  systemName="flame.fill"
                  modifiers={[font({ textStyle: 'caption' }), foregroundStyle('#FF9500')]}
                />
                <Text
                  modifiers={[
                    font({ textStyle: 'caption', weight: 'bold' }),
                    foregroundStyle('#FF9500'),
                  ]}
                >
                  Серия {combo}
                </Text>
              </HStack>
            )}
          </HStack>

          <ProgressView value={progressRatio} modifiers={[tint('#007AFF')]} />
        </VStack>

        {currentTask && (
          <ExamStepCard
            key={`exam-${seed}-step-${currentTask.id}`}
            stepIndex={currentIndex}
            task={currentTask}
            isSolved={stepSolved}
            onMistake={handleStepMistake}
            onSolved={handleStepSolved}
            onSpeak={speak}
          />
        )}

        {stepSolved && (
          <Button
            modifiers={[buttonStyle('borderedProminent'), tint('#34C759')]}
            onPress={handleNextStep}
          >
            <HStack>
              <Spacer />
              <Text modifiers={[foregroundStyle('white'), font({ weight: 'semibold' })]}>
                {isLastStep ? 'Завершить тест' : 'Следующий вопрос'}
              </Text>
              <Image
                systemName={isLastStep ? 'checkmark.circle.fill' : 'arrow.right'}
                modifiers={[foregroundStyle('white'), font({ weight: 'semibold' })]}
              />
              <Spacer />
            </HStack>
          </Button>
        )}
      </>
    );
  };

  return (
    <ScrollView
      modifiers={[
        navigationTitle('Проверка знаний'),
        navigationBarTitleDisplayMode('inline'),
      ]}
    >
      <VStack alignment="leading" spacing={16} modifiers={[padding({ horizontal: 16, vertical: 16 })]}>
        {renderContent()}
      </VStack>
    </ScrollView>
  );
}
