import React, { useState, useEffect, useMemo } from 'react';
import {
  NavigationLink,
  Form,
  Section,
  Text,
  Picker,
  Button,
  Label,
  SwipeActions,
  ContentUnavailableView,
  useNativeState,
} from '@expo/ui/swift-ui';
import {
  navigationTitle,
  searchable,
  pickerStyle,
  tag,
  tint,
} from '@expo/ui/swift-ui/modifiers';
import { parseCategoryArticles } from '../utils/markdownParser';
import { useProgress } from '../store/progress';

interface TopicListScreenProps {
  readonly title: string;
  readonly prefix: string;
  readonly markdownContent: string;
}

export function TopicListScreen({ title, prefix, markdownContent }: TopicListScreenProps) {
  const { isCompleted, completeTopic } = useProgress();
  const [filterMode, setFilterMode] = useState<string | number>('all');
  const searchState = useNativeState('');
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      if (searchState.value !== searchText) {
        setSearchText(searchState.value);
      }
    }, 100);
    return () => clearInterval(interval);
  }, [searchState, searchText]);

  const articles = useMemo(
    () => parseCategoryArticles(prefix, markdownContent),
    [prefix, markdownContent]
  );

  const filtered = articles.filter((item) => {
    const matchesSearch = item.parsed.title
      .toLowerCase()
      .includes(searchText.trim().toLowerCase());
    if (!matchesSearch) return false;

    const done = isCompleted(item.id);
    if (filterMode === 'todo') return !done;
    if (filterMode === 'done') return done;
    return true;
  });

  return (
    <Form
      modifiers={[
        navigationTitle(title),
        searchable(searchState),
      ]}
    >
      <Section
        header={<Text>Темы ({filtered.length})</Text>}
        footer={<Text>Смахните строку вправо, чтобы отметить тему пройденной.</Text>}
      >
        <Picker
          label="Фильтр"
          selection={filterMode}
          onSelectionChange={setFilterMode}
          modifiers={[pickerStyle('segmented')]}
        >
          <Text modifiers={[tag('all')]}>Все</Text>
          <Text modifiers={[tag('todo')]}>Новые</Text>
          <Text modifiers={[tag('done')]}>Пройдено</Text>
        </Picker>

        {filtered.length > 0 ? (
          filtered.map((item) => {
            const done = isCompleted(item.id);
            return (
              <SwipeActions key={item.id}>
                <NavigationLink value={item.id}>
                  <Label
                    title={item.parsed.title}
                    systemImage={done ? 'checkmark.circle.fill' : 'circle'}
                  />
                </NavigationLink>

                <SwipeActions.Actions edge="leading" allowsFullSwipe={true}>
                  <Button
                    label={done ? 'Повторить' : 'Пройдено'}
                    systemImage="checkmark.circle.fill"
                    modifiers={[tint('#34C759')]}
                    onPress={() => completeTopic(item.id, 30)}
                  />
                </SwipeActions.Actions>
              </SwipeActions>
            );
          })
        ) : (
          <ContentUnavailableView
            title="Тем не найдено"
            systemImage="tray"
            description="Измените фильтр или поисковый запрос"
          />
        )}
      </Section>
    </Form>
  );
}
