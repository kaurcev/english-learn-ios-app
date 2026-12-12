import React, { useState, useMemo } from 'react';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { Form, Section, Text, Button, Label, Alert } from '@expo/ui/swift-ui';
import { navigationTitle, buttonStyle, tint } from '@expo/ui/swift-ui/modifiers';
import { parseCategoryArticles, QuizTask } from '../utils/markdownParser';
import { QuizSection } from './QuizSection';
import { useProgress } from '../store/progress';

interface GlobalExamScreenProps {
  readonly allMarkdownFiles: readonly { prefix: string; content: string }[];
}

export function GlobalExamScreen({ allMarkdownFiles }: GlobalExamScreenProps) {
  const { completeTopic } = useProgress();
  const [seed, setSeed] = useState(1);
  const [showResultAlert, setShowResultAlert] = useState(false);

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

  return (
    <Form modifiers={[navigationTitle('Общий тест')]}>
      {examTasks.length > 0 ? (
        <Section>
          <QuizSection
            key={`exam-${seed}`}
            tasks={examTasks}
            onSpeak={speak}
            onAllSolved={() => {
              void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              completeTopic(`exam-${seed}`, 50);
              setShowResultAlert(true);
            }}
          />
        </Section>
      ) : (
        <Section>
          <Text>В темах пока нет тестовых заданий.</Text>
        </Section>
      )}

      <Section>
        <Button
          modifiers={[buttonStyle('bordered'), tint('#007AFF')]}
          onPress={() => setSeed((prev) => prev + 1)}
        >
          <Label title="Сформировать новый вариант" systemImage="arrow.clockwise" />
        </Button>
      </Section>

      <Alert
        title="Тест завершён"
        isPresented={showResultAlert}
        onIsPresentedChange={setShowResultAlert}
      >
        <Alert.Message>
          <Text>Все задания выполнены верно. Начислено 50 XP.</Text>
        </Alert.Message>
        <Alert.Actions>
          <Button label="Готово" onPress={() => setShowResultAlert(false)} />
        </Alert.Actions>
      </Alert>
    </Form>
  );
}
