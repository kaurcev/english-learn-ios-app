import React from 'react';
import { Alert, Button, Text } from '@expo/ui/swift-ui';
import { ReleaseInfo, openReleaseUrl } from '../utils/appUpdater';
import { GITHUB_RELEASES_URL } from '../config/github';

interface UpdateAlertProps {
  readonly release: ReleaseInfo | null;
  readonly isPresented: boolean;
  readonly onDismiss: () => void;
}

export function UpdateAlert({ release, isPresented, onDismiss }: UpdateAlertProps) {
  return (
    <Alert
      title={release ? `Доступна версия ${release.latestVersion}` : 'Доступно обновление'}
      isPresented={isPresented}
      onIsPresentedChange={(open) => {
        if (!open) onDismiss();
      }}
    >
      <Alert.Message>
        <Text>
          {release?.releaseNotes || 'Вышла новая версия приложения в GitHub Releases.'}
        </Text>
      </Alert.Message>
      <Alert.Actions>
        <Button
          label="Скачать"
          onPress={() => {
            onDismiss();
            void openReleaseUrl(release?.downloadUrl ?? GITHUB_RELEASES_URL);
          }}
        />
        <Button
          label="Позже"
          role="cancel"
          onPress={onDismiss}
        />
      </Alert.Actions>
    </Alert>
  );
}
