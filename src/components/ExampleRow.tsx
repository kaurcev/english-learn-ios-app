import React from 'react';
import { VStack, HStack, Text, Button, Spacer, Label } from '@expo/ui/swift-ui';
import {
  foregroundStyle,
  font,
  padding,
  buttonStyle,
  background,
  cornerRadius,
  tint,
  controlSize,
} from '@expo/ui/swift-ui/modifiers';

interface ExampleRowProps {
  readonly en: string;
  readonly isRecording: boolean;
  readonly onSpeak: () => void;
  readonly onToggleRecord: () => void;
}

export function ExampleRow({ en, isRecording, onSpeak, onToggleRecord }: ExampleRowProps) {
  const [englishPart, russianPart] = en.split('|').map((s) => s.trim());

  return (
    <VStack
      alignment="leading"
      spacing={10}
      modifiers={[
        padding({ horizontal: 14, vertical: 12 }),
        background({ type: 'material', material: 'regular' }),
        cornerRadius(12),
      ]}
    >
      <VStack alignment="leading" spacing={3}>
        <Text modifiers={[font({ textStyle: 'headline' })]}>
          {englishPart}
        </Text>
        {russianPart && (
          <Text
            modifiers={[
              font({ textStyle: 'subheadline' }),
              foregroundStyle({ type: 'hierarchical', style: 'secondary' }),
            ]}
          >
            {russianPart}
          </Text>
        )}
      </VStack>

      <HStack spacing={8}>
        <Button
          modifiers={[buttonStyle('bordered'), controlSize('small'), tint('#007AFF')]}
          onPress={onSpeak}
        >
          <Label title="Слушать" systemImage="speaker.wave.2.fill" />
        </Button>

        <Button
          role={isRecording ? 'destructive' : undefined}
          modifiers={[
            buttonStyle(isRecording ? 'borderedProminent' : 'bordered'),
            controlSize('small'),
            tint(isRecording ? '#FF3B30' : '#007AFF'),
          ]}
          onPress={onToggleRecord}
        >
          <Label
            title={isRecording ? 'Стоп' : 'Повторить'}
            systemImage={isRecording ? 'stop.fill' : 'mic.fill'}
            modifiers={isRecording ? [foregroundStyle('white')] : []}
          />
        </Button>

        <Spacer />
      </HStack>
    </VStack>
  );
}
