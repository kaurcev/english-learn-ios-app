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
  Label,
} from '@expo/ui/swift-ui';
import {
  foregroundStyle,
  font,
  padding,
  buttonStyle,
  tint,
} from '@expo/ui/swift-ui/modifiers';
import { QuizTask } from '../../utils/markdownParser';
import { ExamStepCard } from '../exam/ExamStepCard';
import { NextTopicTarget } from '../ArticleViewer';

interface PracticeStepViewProps {
  readonly task: QuizTask;
  readonly taskIndex: number;
  readonly totalTasks: number;
  readonly isTaskSolved: boolean;
  readonly allTasksSolved: boolean;
  readonly alreadyDone: boolean;
  readonly nextTopic?: NextTopicTarget;
  readonly onBackToTheory: () => void;
  readonly onTaskSolved: () => void;
  readonly onNextTask: () => void;
  readonly onSpeak: (phrase: string) => void;
}

export function PracticeStepView({
  task,
  taskIndex,
  totalTasks,
  isTaskSolved,
  allTasksSolved,
  alreadyDone,
  nextTopic,
  onBackToTheory,
  onTaskSolved,
  onNextTask,
  onSpeak,
}: PracticeStepViewProps) {
  const isLastTask = taskIndex + 1 >= totalTasks;

  return (
    <VStack alignment="leading" spacing={16}>
      <HStack>
        <Button
          modifiers={[buttonStyle('plain'), tint('#007AFF')]}
          onPress={onBackToTheory}
        >
          <HStack spacing={4}>
            <Image systemName="book" modifiers={[font({ textStyle: 'subheadline' })]} />
            <Text modifiers={[font({ textStyle: 'subheadline', weight: 'medium' })]}>
              Вернуться к теории
            </Text>
          </HStack>
        </Button>

        <Spacer />
      </HStack>

      <ExamStepCard
        key={`article-task-${task.id}`}
        stepIndex={taskIndex}
        task={task}
        isSolved={isTaskSolved}
        onMistake={() => {}}
        onSolved={onTaskSolved}
        onSpeak={onSpeak}
      />

      {isTaskSolved && (
        <Button
          modifiers={[buttonStyle('borderedProminent'), tint('#34C759')]}
          onPress={onNextTask}
        >
          <HStack>
            <Spacer />
            <Text modifiers={[foregroundStyle('white'), font({ weight: 'semibold' })]}>
              {isLastTask ? 'Завершить урок' : 'Следующее задание'}
            </Text>
            <Image
              systemName={isLastTask ? 'checkmark.circle.fill' : 'arrow.right'}
              modifiers={[foregroundStyle('white'), font({ weight: 'semibold' })]}
            />
            <Spacer />
          </HStack>
        </Button>
      )}

      {(allTasksSolved || alreadyDone) && nextTopic && (
        <VStack alignment="leading" spacing={8} modifiers={[padding({ top: 6 })]}>
          <Divider />
          <NavigationLink value={nextTopic.id}>
            <Label title={`Следующая тема: ${nextTopic.title}`} systemImage="arrow.right.circle" />
          </NavigationLink>
        </VStack>
      )}
    </VStack>
  );
}
