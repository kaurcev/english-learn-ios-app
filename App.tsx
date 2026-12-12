import React, { useState, useEffect, useMemo } from 'react';
import {
  Host,
  NavigationStack,
  NavigationLink,
  NavigationDestination,
  Form,
  Section,
  HStack,
  Text,
  Spacer,
  Gauge,
  Label,
  Button,
  Alert,
} from '@expo/ui/swift-ui';
import {
  navigationTitle,
  foregroundStyle,
  gaugeStyle,
  tint,
  buttonStyle,
} from '@expo/ui/swift-ui/modifiers';
import { ProgressProvider, useProgress, DAILY_GOAL_XP } from './src/store/progress';
import { ContentProvider, useContent, CategoryId } from './src/store/content';
import { TopicListScreen } from './src/components/TopicListScreen';
import { ArticleViewer } from './src/components/ArticleViewer';
import { GlobalExamScreen } from './src/components/GlobalExamScreen';
import { AboutScreen } from './src/components/AboutScreen';
import { UpdateAlert } from './src/components/UpdateAlert';
import { parseCategoryArticles } from './src/utils/markdownParser';
import { checkAppRelease, openReleaseUrl, ReleaseInfo } from './src/utils/appUpdater';

type SFSymbolName = NonNullable<React.ComponentProps<typeof Label>['systemImage']>;

const CATEGORY_META: readonly { id: CategoryId; title: string; icon: SFSymbolName }[] = [
  { id: 'grammar', title: 'Грамматика', icon: 'book.fill' },
  { id: 'pronunciation', title: 'Произношение', icon: 'waveform' },
  { id: 'proverbs', title: 'Пословицы', icon: 'quote.bubble.fill' },
  { id: 'idioms', title: 'Идиомы', icon: 'text.bubble.fill' },
];

function HomeScreen() {
  const { xp, dailyXp, streak, completedIds, resetProgress } = useProgress();
  const { content } = useContent();

  const [showResetAlert, setShowResetAlert] = useState(false);
  const [availableRelease, setAvailableRelease] = useState<ReleaseInfo | null>(null);
  const [showStartupUpdateAlert, setShowStartupUpdateAlert] = useState(false);

  useEffect(() => {
    void checkAppRelease().then((info) => {
      if (info?.isUpdateAvailable) {
        setAvailableRelease(info);
        setShowStartupUpdateAlert(true);
      }
    });
  }, []);

  const categoriesData = useMemo(() => {
    return CATEGORY_META.map((cat) => {
      const md = content[cat.id];
      const articles = parseCategoryArticles(cat.id, md);
      const done = articles.filter((a) => completedIds.includes(a.id)).length;
      return { ...cat, content: md, articles, total: articles.length, done };
    });
  }, [content, completedIds]);

  const allArticles = useMemo(
    () => categoriesData.flatMap((c) => c.articles),
    [categoriesData]
  );

  const totalTopics = categoriesData.reduce((sum, c) => sum + c.total, 0);
  const totalDone = categoriesData.reduce((sum, c) => sum + c.done, 0);
  const overallRatio = totalTopics > 0 ? totalDone / totalTopics : 0;
  const dailyRatio = Math.min(1, dailyXp / DAILY_GOAL_XP);

  const allFiles = useMemo(
    () => CATEGORY_META.map((c) => ({ prefix: c.id, content: content[c.id] })),
    [content]
  );

  return (
    <NavigationStack>
      <Form modifiers={[navigationTitle('Английский')]}>
        {availableRelease?.isUpdateAvailable && (
          <Section header={<Text>Обновление</Text>}>
            <Button
              modifiers={[buttonStyle('plain'), tint('#007AFF')]}
              onPress={() => void openReleaseUrl(availableRelease.downloadUrl)}
            >
              <HStack>
                <Label
                  title={`Доступна версия ${availableRelease.latestVersion}`}
                  systemImage="arrow.down.circle.fill"
                />
                <Spacer />
                <Text modifiers={[foregroundStyle('#007AFF')]}>Скачать</Text>
              </HStack>
            </Button>
          </Section>
        )}

        <Section header={<Text>Прогресс</Text>}>
          <HStack>
            <Label title="Дней подряд" systemImage="calendar" />
            <Spacer />
            <Text modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' })]}>
              {streak}
            </Text>
          </HStack>

          <HStack>
            <Label title="Набрано баллов" systemImage="star.fill" />
            <Spacer />
            <Text modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' })]}>
              {xp} XP
            </Text>
          </HStack>

          <Gauge
            value={dailyRatio}
            currentValueLabel={<Text>{dailyXp}/{DAILY_GOAL_XP}</Text>}
            modifiers={[gaugeStyle('linearCapacity'), tint('#007AFF')]}
          >
            <Text>Дневная норма</Text>
          </Gauge>

          <Gauge
            value={overallRatio}
            currentValueLabel={<Text>{totalDone}/{totalTopics}</Text>}
            modifiers={[gaugeStyle('linearCapacity'), tint('#34C759')]}
          >
            <Text>Общий прогресс курса</Text>
          </Gauge>
        </Section>

        <Section header={<Text>Обучение</Text>}>
          {categoriesData.map((cat) => (
            <NavigationLink key={cat.id} value={`cat-${cat.id}`}>
              <HStack>
                <Label title={cat.title} systemImage={cat.icon} />
                <Spacer />
                <Text modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' })]}>
                  {cat.done}/{cat.total}
                </Text>
              </HStack>
            </NavigationLink>
          ))}
        </Section>

        <Section
          header={<Text>Тестирование</Text>}
          footer={<Text>Случайная выборка вопросов и фраз по всем разделам курса.</Text>}
        >
          <NavigationLink value="global-exam">
            <Label title="Проверка знаний" systemImage="checkmark.seal.fill" />
          </NavigationLink>
        </Section>

        <Section header={<Text>Приложение</Text>}>
          <NavigationLink value="about">
            <Label title="О проекте" systemImage="info.circle.fill" />
          </NavigationLink>
        </Section>

        {xp > 0 && (
          <Section>
            <Alert
              title="Сбросить прогресс?"
              isPresented={showResetAlert}
              onIsPresentedChange={setShowResetAlert}
            >
              <Alert.Trigger>
                <Button
                  role="destructive"
                  modifiers={[buttonStyle('plain'), tint('red')]}
                  onPress={() => setShowResetAlert(true)}
                >
                  <Label title="Сбросить прогресс" systemImage="arrow.counterclockwise" />
                </Button>
              </Alert.Trigger>
              <Alert.Message>
                <Text>Все пройденные темы, баллы и серия дней будут обнулены.</Text>
              </Alert.Message>
              <Alert.Actions>
                <Button
                  label="Сбросить"
                  role="destructive"
                  onPress={() => {
                    resetProgress();
                    setShowResetAlert(false);
                  }}
                />
                <Button
                  label="Отмена"
                  role="cancel"
                  onPress={() => setShowResetAlert(false)}
                />
              </Alert.Actions>
            </Alert>
          </Section>
        )}
      </Form>

      {categoriesData.map((cat) => (
        <NavigationDestination key={cat.id} value={`cat-${cat.id}`}>
          <TopicListScreen
            title={cat.title}
            prefix={cat.id}
            markdownContent={cat.content}
          />
        </NavigationDestination>
      ))}

      {allArticles.map((article) => (
        <NavigationDestination key={article.id} value={article.id}>
          <ArticleViewer
            id={article.id}
            rawMarkdown={article.raw}
            nextTopic={article.nextTopic}
          />
        </NavigationDestination>
      ))}

      <NavigationDestination value="global-exam">
        <GlobalExamScreen allMarkdownFiles={allFiles} />
      </NavigationDestination>

      <NavigationDestination value="about">
        <AboutScreen />
      </NavigationDestination>

      <UpdateAlert
        release={availableRelease}
        isPresented={showStartupUpdateAlert}
        onDismiss={() => setShowStartupUpdateAlert(false)}
      />
    </NavigationStack>
  );
}

export default function App() {
  return (
    <ContentProvider>
      <ProgressProvider>
        <Host style={{ flex: 1 }}>
          <HomeScreen />
        </Host>
      </ProgressProvider>
    </ContentProvider>
  );
}
