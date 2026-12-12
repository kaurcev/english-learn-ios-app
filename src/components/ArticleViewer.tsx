import React, { useState, useMemo } from 'react';
import { Image as RNImage } from 'react-native';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { useAudioRecorder, RecordingPresets, AudioModule } from 'expo-audio';
import {
  Form,
  Section,
  VStack,
  Text,
  Button,
  Label,
  NavigationLink,
  Alert,
} from '@expo/ui/swift-ui';
import {
  navigationTitle,
  foregroundStyle,
  font,
  padding,
  buttonStyle,
  tint,
} from '@expo/ui/swift-ui/modifiers';
import { useProgress } from '../store/progress';
import { parseMarkdownArticle } from '../utils/markdownParser';
import { ExampleRow } from './ExampleRow';
import { QuizSection } from './QuizSection';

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
  const { isCompleted, completeTopic } = useProgress();

  const [showDoneAlert, setShowDoneAlert] = useState(false);
  const [earnedLastXp, setEarnedLastXp] = useState(0);
  const [recordingBlockId, setRecordingBlockId] = useState<string | null>(null);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);

  const alreadyDone = isCompleted(id);

  const speak = (phrase: string) => {
    void Speech.stop();
    Speech.speak(phrase, { language: 'en-US', rate: 0.9 });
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
    setEarnedLastXp(alreadyDone ? 10 : reward);
    completeTopic(id, reward);
    setShowDoneAlert(true);
  };

  return (
    <Form modifiers={[navigationTitle(article.title)]}>
      <Section
        header={<Text>Материал и практика речи</Text>}
        footer={<Text>Используйте кнопки справа от примера для прослушивания или записи голоса.</Text>}
      >
        {article.blocks.map((block) => {
          if (block.type === 'heading') {
            return (
              <Text
                key={block.id}
                modifiers={[font({ textStyle: 'title3', weight: 'bold' }), padding({ top: 8, bottom: 2 })]}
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
                ru={block.ru}
                isRecording={recordingBlockId === block.id}
                onSpeak={() => speak(block.en)}
                onToggleRecord={() => void toggleRecord(block.id)}
              />
            );
          }

          if (block.type === 'image') {
            return (
              <VStack key={block.id} spacing={6} modifiers={[padding({ vertical: 6 })]}>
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
            <Text key={block.id} modifiers={[font({ textStyle: 'body' }), padding({ vertical: 4 })]}>
              {block.text}
            </Text>
          );
        })}
      </Section>

      {article.tasks.length > 0 ? (
        <QuizSection
          tasks={article.tasks}
          onSpeak={speak}
          onAllSolved={() => finishLesson(30 + article.tasks.length * 15)}
        />
      ) : (
        <Section header={<Text>Завершение</Text>}>
          <Button
            modifiers={[buttonStyle(alreadyDone ? 'bordered' : 'borderedProminent'), tint('#34C759')]}
            onPress={() => {
              void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              finishLesson(30);
            }}
          >
            <Label
              title={alreadyDone ? 'Тема пройдена' : 'Отметить тему пройденной (+30 XP)'}
              systemImage="checkmark.circle.fill"
              modifiers={alreadyDone ? [] : [foregroundStyle('white')]}
            />
          </Button>
        </Section>
      )}

      {nextTopic && (
        <Section header={<Text>Далее</Text>}>
          <NavigationLink value={nextTopic.id}>
            <VStack alignment="leading" spacing={2} modifiers={[padding({ vertical: 2 })]}>
              <Text modifiers={[font({ textStyle: 'caption', weight: 'semibold' }), foregroundStyle('#007AFF')]}>
                Следующая тема
              </Text>
              <Text modifiers={[font({ textStyle: 'headline' })]}>{nextTopic.title}</Text>
            </VStack>
          </NavigationLink>
        </Section>
      )}

      <Alert
        title="Тема пройдена"
        isPresented={showDoneAlert}
        onIsPresentedChange={setShowDoneAlert}
      >
        <Alert.Message>
          <Text>Начислено {earnedLastXp} XP. Прогресс сохранён.</Text>
        </Alert.Message>
        <Alert.Actions>
          <Button label="Продолжить" onPress={() => setShowDoneAlert(false)} />
        </Alert.Actions>
      </Alert>
    </Form>
  );
}
