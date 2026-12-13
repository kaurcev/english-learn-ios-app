import React, { useState, useMemo, useEffect } from 'react';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { useAudioRecorder, RecordingPresets, AudioModule } from 'expo-audio';
import { ScrollView, VStack } from '@expo/ui/swift-ui';
import {
  navigationTitle,
  navigationBarTitleDisplayMode,
  padding,
} from '@expo/ui/swift-ui/modifiers';
import { useProgress } from '../store/progress';
import { parseMarkdownArticle } from '../utils/markdownParser';
import { LessonStepIndicator } from './article/LessonStepIndicator';
import { TheoryStepView } from './article/TheoryStepView';
import { PracticeStepView } from './article/PracticeStepView';
import { LessonCompleteView } from './article/LessonCompleteView';

export interface NextTopicTarget {
  readonly id: string;
  readonly title: string;
}

interface ArticleViewerProps {
  readonly rawMarkdown: string;
  readonly id: string;
  readonly nextTopic?: NextTopicTarget;
}

export function ArticleViewer({ rawMarkdown, id, nextTopic }: ArticleViewerProps) {
  const article = useMemo(() => parseMarkdownArticle(id, rawMarkdown), [id, rawMarkdown]);
  const { xp, isCompleted, completeTopic } = useProgress();

  // 0 = Теория, 1..N = Задания теста
  const [activeStep, setActiveStep] = useState(0);
  const [solvedTaskIndices, setSolvedTaskIndices] = useState<number[]>([]);
  const [lessonRewarded, setLessonRewarded] = useState(false);
  const [isLessonCompleted, setIsLessonCompleted] = useState(false);
  const [earnedLastXp, setEarnedLastXp] = useState(0);
  const [attemptVersion, setAttemptVersion] = useState(0);

  const [recordingBlockId, setRecordingBlockId] = useState<string | null>(null);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);

  const alreadyDone = isCompleted(id);
  const totalTasks = article.tasks.length;

  // Сбрасываем локальное состояние урока при общем сбросе прогресса в настройках
  useEffect(() => {
    if (xp === 0 && !alreadyDone) {
      setActiveStep(0);
      setSolvedTaskIndices([]);
      setLessonRewarded(false);
      setIsLessonCompleted(false);
      setEarnedLastXp(0);
      setAttemptVersion((prev) => prev + 1);
    }
  }, [xp, alreadyDone]);

  const speak = (phrase: string) => {
    const cleanEnglish = phrase.split('|')[0].trim();
    void Speech.stop();
    Speech.speak(cleanEnglish, { language: 'en-US', rate: 0.9 });
  };

  const toggleRecord = async (blockId: string) => {
    try {
      if (recordingBlockId === blockId) {
        await recorder.stop();
        setRecordingBlockId(null);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        return;
      }
      if (recordingBlockId !== null) await recorder.stop();

      const { granted } = await AudioModule.requestRecordingPermissionsAsync();
      if (!granted) return;

      await AudioModule.setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setRecordingBlockId(blockId);
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      setRecordingBlockId(null);
    }
  };

  const finishLesson = (reward: number) => {
    if (!lessonRewarded) {
      const gained = alreadyDone ? 10 : reward;
      setEarnedLastXp(gained);
      completeTopic(id, reward);
      setLessonRewarded(true);
    }
    setIsLessonCompleted(true);
  };

  const handleSelectStep = (step: number) => {
    void Haptics.selectionAsync();
    setIsLessonCompleted(false);
    setActiveStep(step);
  };

  const handleStartPractice = () => {
    void Haptics.selectionAsync();
    setIsLessonCompleted(false);
    setActiveStep(1);
  };

  const handleTaskSolved = (taskIndex: number) => {
    if (!solvedTaskIndices.includes(taskIndex)) {
      setSolvedTaskIndices((prev) => [...prev, taskIndex]);
    }
  };

  const handleNextTask = (taskIndex: number) => {
    void Haptics.selectionAsync();

    if (taskIndex + 1 < totalTasks) {
      setActiveStep(taskIndex + 2);
      return;
    }

    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    finishLesson(30 + totalTasks * 15);
  };

  const currentTaskIndex = activeStep - 1;
  const currentTask = activeStep > 0 ? article.tasks[currentTaskIndex] : undefined;
  const allTasksSolved = totalTasks > 0 && solvedTaskIndices.length === totalTasks;

  const renderStage = () => {
    if (isLessonCompleted) {
      return (
        <LessonCompleteView
          title={article.title}
          earnedXp={earnedLastXp}
          nextTopic={nextTopic}
          onReviewTheory={() => handleSelectStep(0)}
        />
      );
    }

    if (activeStep === 0 || !currentTask) {
      return (
        <TheoryStepView
          title={article.title}
          blocks={article.blocks}
          hasQuiz={totalTasks > 0}
          alreadyDone={alreadyDone}
          recordingBlockId={recordingBlockId}
          nextTopic={nextTopic}
          onSpeak={speak}
          onToggleRecord={(blockId) => void toggleRecord(blockId)}
          onStartPractice={handleStartPractice}
          onCompleteWithoutQuiz={() => {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            finishLesson(30);
          }}
        />
      );
    }

    return (
      <PracticeStepView
        key={`practice-${id}-v${attemptVersion}`}
        task={currentTask}
        taskIndex={currentTaskIndex}
        totalTasks={totalTasks}
        isTaskSolved={solvedTaskIndices.includes(currentTaskIndex)}
        allTasksSolved={allTasksSolved}
        alreadyDone={alreadyDone}
        nextTopic={nextTopic}
        onBackToTheory={() => handleSelectStep(0)}
        onTaskSolved={() => handleTaskSolved(currentTaskIndex)}
        onNextTask={() => handleNextTask(currentTaskIndex)}
        onSpeak={speak}
      />
    );
  };

  return (
    <ScrollView
      modifiers={[
        navigationTitle(article.title),
        navigationBarTitleDisplayMode('inline'),
      ]}
    >
      <VStack alignment="leading" spacing={16} modifiers={[padding({ horizontal: 16, vertical: 16 })]}>
        {!isLessonCompleted && (
          <LessonStepIndicator
            activeStep={activeStep}
            totalQuizTasks={totalTasks}
            solvedTaskIndices={solvedTaskIndices}
            onSelectStep={handleSelectStep}
          />
        )}

        {renderStage()}
      </VStack>
    </ScrollView>
  );
}
