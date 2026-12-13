import React, { useState } from 'react';
import * as Haptics from 'expo-haptics';
import {
  Form,
  Section,
  HStack,
  Text,
  Spacer,
  Label,
  Link,
  ShareLink,
  Button,
  ProgressView,
} from '@expo/ui/swift-ui';
import {
  navigationTitle,
  foregroundStyle,
  font,
  padding,
  buttonStyle,
  tint,
  disabled,
} from '@expo/ui/swift-ui/modifiers';
import { useContent } from '../store/content';
import { useProgress } from '../store/progress';
import { checkAppRelease, getCurrentAppVersion, ReleaseInfo } from '../utils/appUpdater';
import { GITHUB_REPO_URL, GITHUB_RELEASES_URL } from '../config/github';
import { UpdateAlert } from './UpdateAlert';

const HTTPS_PREFIX = 'https://';
const SUPPORT_URL = `${HTTPS_PREFIX}${['yoomoney', 'ru'].join('.')}/to/4100110853907883`;
const TG_HOST = ['t', 'me'].join('.');

const PROJECT_LINKS = [
  {
    id: 'github',
    title: 'Исходный код на GitHub',
    url: GITHUB_REPO_URL,
  },
  {
    id: 'tg-channel',
    title: 'Telegram-канал',
    url: `${HTTPS_PREFIX}${TG_HOST}/typicalfolder`,
  },
  {
    id: 'tg-author',
    title: 'Связаться с автором',
    url: `${HTTPS_PREFIX}${TG_HOST}/kaurcev`,
  },
] as const;

export function AboutScreen() {
  const { updatedAt, isSyncing, lastSyncError, syncFromGitHub } = useContent();
  const { xp, resetProgress } = useProgress();

  const [isCheckingApp, setIsCheckingApp] = useState(false);
  const [releaseInfo, setReleaseInfo] = useState<ReleaseInfo | null>(null);
  const [showUpdateAlert, setShowUpdateAlert] = useState(false);
  const [appCheckStatus, setAppCheckStatus] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const currentVersion = getCurrentAppVersion();
  const hasProgress = xp > 0;

  const handleManualSync = async () => {
    const ok = await syncFromGitHub();
    void Haptics.notificationAsync(
      ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning
    );
  };

  const handleCheckAppRelease = async () => {
    setIsCheckingApp(true);
    setAppCheckStatus(null);
    const info = await checkAppRelease();
    setIsCheckingApp(false);

    if (!info) {
      setAppCheckStatus('Не удалось проверить релизы на GitHub');
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      return;
    }

    setReleaseInfo(info);
    if (info.isUpdateAvailable) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowUpdateAlert(true);
    } else {
      setAppCheckStatus(`Установлена актуальная версия (${info.currentVersion})`);
      void Haptics.selectionAsync();
    }
  };

  const handleExecuteReset = () => {
    setConfirmingReset(false);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    resetProgress();
  };

  const getDataFooterText = (): string => {
    if (confirmingReset) {
      return 'Все пройденные темы, серия дней и баллы XP будут безвозвратно удалены.';
    }
    if (hasProgress) {
      return 'Удалит историю пройденных тем, серию дней и набранные баллы XP.';
    }
    return 'Прогресс обучения пока не накоплен.';
  };

  return (
    <Form modifiers={[navigationTitle('О проекте')]}>
      <Section header={<Text>Описание</Text>}>
        <Text modifiers={[font({ textStyle: 'body' }), padding({ vertical: 4 })]}>
          Персональный справочник и тренажёр для изучения английского языка: грамматика, фонетика, пословицы и идиомы с озвучкой примеров и проверкой знаний.
        </Text>
      </Section>

      <Section
        header={<Text>Обновление приложения</Text>}
        footer={<Text>{appCheckStatus ?? 'Новые сборки публикуются в разделе Releases репозитория.'}</Text>}
      >
        <HStack>
          <Label title="Текущая версия" systemImage="app.badge" />
          <Spacer />
          <Text modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' })]}>
            {currentVersion}
          </Text>
        </HStack>

        <Button
          modifiers={[buttonStyle('plain'), tint('#007AFF')]}
          onPress={() => void handleCheckAppRelease()}
        >
          <HStack>
            <Label
              title={isCheckingApp ? 'Проверка релизов...' : 'Проверить обновления'}
              systemImage="arrow.down.circle"
            />
            <Spacer />
            {isCheckingApp && <ProgressView />}
          </HStack>
        </Button>
      </Section>

      <Section
        header={<Text>Обновление материалов</Text>}
        footer={<Text>{lastSyncError ?? 'Материалы автоматически загружаются из Markdown-файлов репозитория.'}</Text>}
      >
        <HStack>
          <Label title="Обновлено" systemImage="arrow.triangle.2.circlepath" />
          <Spacer />
          <Text modifiers={[foregroundStyle({ type: 'hierarchical', style: 'secondary' })]}>
            {updatedAt ?? 'Встроенная база'}
          </Text>
        </HStack>

        <Button
          modifiers={[buttonStyle('plain'), tint('#007AFF')]}
          onPress={() => void handleManualSync()}
        >
          <HStack>
            <Label
              title={isSyncing ? 'Синхронизация...' : 'Обновить базу уроков'}
              systemImage="icloud.and.arrow.down"
            />
            <Spacer />
            {isSyncing && <ProgressView />}
          </HStack>
        </Button>
      </Section>

      <Section
        header={<Text>Поддержка</Text>}
        footer={<Text>Добровольная поддержка помогает развитию проекта и добавлению новых материалов.</Text>}
      >
        <Link label="Поддержать автора (ЮMoney)" destination={SUPPORT_URL} />
      </Section>

      <Section header={<Text>Ссылки и контакты</Text>}>
        {PROJECT_LINKS.map((item) => (
          <Link key={item.id} label={item.title} destination={item.url} />
        ))}
      </Section>

      <Section header={<Text>Поделиться</Text>}>
        <ShareLink item={GITHUB_RELEASES_URL}>
          <Label title="Поделиться приложением" systemImage="square.and.arrow.up" />
        </ShareLink>
      </Section>

      <Section header={<Text>Данные</Text>} footer={<Text>{getDataFooterText()}</Text>}>
        {confirmingReset ? (
          <>
            <Button
              role="destructive"
              modifiers={[buttonStyle('plain'), tint('#FF3B30')]}
              onPress={handleExecuteReset}
            >
              <Label title="Подтвердить сброс" systemImage="trash.fill" />
            </Button>

            <Button
              modifiers={[buttonStyle('plain'), tint('#007AFF')]}
              onPress={() => {
                void Haptics.selectionAsync();
                setConfirmingReset(false);
              }}
            >
              <Label title="Отмена" systemImage="xmark.circle" />
            </Button>
          </>
        ) : (
          <Button
            role="destructive"
            modifiers={[
              buttonStyle('plain'),
              tint(hasProgress ? '#FF3B30' : '#8E8E93'),
              disabled(!hasProgress),
            ]}
            onPress={() => {
              if (!hasProgress) return;
              void Haptics.selectionAsync();
              setConfirmingReset(true);
            }}
          >
            <Label title="Сбросить прогресс" systemImage="arrow.counterclockwise" />
          </Button>
        )}
      </Section>

      <UpdateAlert
        release={releaseInfo}
        isPresented={showUpdateAlert}
        onDismiss={() => setShowUpdateAlert(false)}
      />
    </Form>
  );
}
