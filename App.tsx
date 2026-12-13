import React, { useState, useEffect, useMemo } from 'react';
import {
  Host,
  NavigationStack,
  NavigationLink,
  NavigationDestination,
  Form,
  Section,
  HStack,
  VStack,
  Text,
  Spacer,
  Gauge,
  Label,
  Button,
  Image,
} from '@expo/ui/swift-ui';
import {
  navigationTitle,
  foregroundStyle,
  gaugeStyle,
  tint,
  buttonStyle,
  font,
  padding,
  background,
  cornerRadius,
  frame,
} from '@expo/ui/swift-ui/modifiers';
import { ProgressProvider, useProgress, DAILY_GOAL_XP } from './src/store/progress';
import { ContentProvider, useContent } from './src/store/content';
import { CATEGORY_META } from './src/config/categories';
import { ContinueLessonCard, NextLessonTarget } from './src/components/home/ContinueLessonCard';
import { CategoryCardRow } from './src/components/home/CategoryCardRow';
import { TopicListScreen } from './src/components/TopicListScreen';
import { ArticleViewer } from './src/components/ArticleViewer';
import { GlobalExamScreen } from './src/components/GlobalExamScreen';
import { AboutScreen } from './src/components/AboutScreen';
import { UpdateAlert } from './src/components/UpdateAlert';
import { parseCategoryArticles } from './src/utils/markdownParser';
import { checkAppRelease, openReleaseUrl, ReleaseInfo } from './src/utils/appUpdater';

function formatDaysCount(count: number): string {
  const mod100 = count % 100;
  if (mod100 >= 11 && mod100 <= 14) return `${count} дней`;

  const mod10 = count % 10;
  if (mod10 === 1) return `${count} день`;
  if (mod10 >= 2 && mod10 <= 4) return `${count} дня`;
  return `${count} дней`;
}

function HomeScreen() {
  const { xp, dailyXp, streak, completedIds } = useProgress();
  const { content } = useContent();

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

  const nextLesson = useMemo<NextLessonTarget | null>(() => {
    for (const cat of categoriesData) {
      const firstTodo = cat.articles.find((a) => !completedIds.includes(a.id));
      if (firstTodo) {
        return {
          id: firstTodo.id,
          title: firstTodo.parsed.title,
          categoryTitle: cat.title,
          color: cat.color,
        };
      }
    }
    return null;
  }, [categoriesData, completedIds]);

  const totalTopics = categoriesData.reduce((sum, c) => sum + c.total, 0);
  const totalDone = categoriesData.reduce((sum, c) => sum + c.done, 0);
  const dailyRatio = Math.min(1, dailyXp / DAILY_GOAL_XP);
  const goalReached = dailyXp >= DAILY_GOAL_XP;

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

        <Section>
          <ContinueLessonCard nextLesson={nextLesson} />
        </Section>

        <Section
          header={<Text>Прогресс</Text>}
          footer={<Text>Пройдено {totalDone} из {totalTopics} тем курса.</Text>}
        >
          <HStack modifiers={[padding({ vertical: 2 })]}>
            <HStack spacing={6}>
              <Image
                systemName="flame.fill"
                modifiers={[foregroundStyle(streak > 0 ? '#FF9500' : '#8E8E93')]}
              />
              <Text modifiers={[font({ textStyle: 'body', weight: 'semibold' })]}>
                {formatDaysCount(streak)}
              </Text>
            </HStack>

            <Spacer />

            <HStack spacing={6}>
              <Image systemName="star.fill" modifiers={[foregroundStyle('#FFCC00')]} />
              <Text modifiers={[font({ textStyle: 'body', weight: 'semibold' })]}>
                {xp} XP
              </Text>
            </HStack>
          </HStack>

          <Gauge
            value={dailyRatio}
            currentValueLabel={<Text>{dailyXp}/{DAILY_GOAL_XP}</Text>}
            modifiers={[gaugeStyle('linearCapacity'), tint(goalReached ? '#34C759' : '#007AFF')]}
          >
            <Text>{goalReached ? 'Дневная цель выполнена' : 'Цель на сегодня'}</Text>
          </Gauge>
        </Section>

        <Section header={<Text>Разделы курса</Text>}>
          {categoriesData.map((cat) => (
            <CategoryCardRow
              key={cat.id}
              category={cat}
              done={cat.done}
              total={cat.total}
            />
          ))}
        </Section>

        <Section
          header={<Text>Практика</Text>}
          footer={<Text>Случайная выборка вопросов и фраз по всем разделам курса.</Text>}
        >
          <NavigationLink value="global-exam">
            <HStack spacing={12} modifiers={[padding({ vertical: 3 })]}>
              <VStack
                modifiers={[
                  frame({ width: 32, height: 32 }),
                  background('#FF2D55'),
                  cornerRadius(8),
                ]}
              >
                <Image
                  systemName="checkmark.seal.fill"
                  modifiers={[
                    font({ textStyle: 'subheadline', weight: 'semibold' }),
                    foregroundStyle('white'),
                  ]}
                />
              </VStack>

              <VStack alignment="leading" spacing={2}>
                <Text
                  modifiers={[
                    font({ textStyle: 'body', weight: 'medium' }),
                    foregroundStyle({ type: 'hierarchical', style: 'primary' }),
                  ]}
                >
                  Проверка знаний
                </Text>
                <Text
                  modifiers={[
                    font({ textStyle: 'caption' }),
                    foregroundStyle({ type: 'hierarchical', style: 'secondary' }),
                  ]}
                >
                  Смешанный тест по всем темам
                </Text>
              </VStack>
            </HStack>
          </NavigationLink>
        </Section>

        <Section>
          <NavigationLink value="about">
            <Label title="О проекте и обновления" systemImage="info.circle" />
          </NavigationLink>
        </Section>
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
