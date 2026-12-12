import React from 'react';
import { VStack, HStack, Text, Button, Spacer, Image } from '@expo/ui/swift-ui';
import { foregroundStyle, font, padding, buttonStyle } from '@expo/ui/swift-ui/modifiers';

interface ExampleRowProps {
  readonly en: string;
  readonly ru?: string;
  readonly isRecording: boolean;
  readonly onSpeak: () => void;
  readonly onToggleRecord: () => void;
}

export function ExampleRow({ en, ru, isRecording, onSpeak, onToggleRecord }: ExampleRowProps) {
  return (
    <HStack modifiers={[padding({ vertical: 4 })]}>
      <VStack alignment="leading" spacing={2}>
        <Text modifiers={[font({ textStyle: 'headline' }), foregroundStyle('#FF9500')]}>
          {en}
        </Text>
        {ru && (
          <Text
            modifiers={[
              font({ textStyle: 'subheadline' }),
              foregroundStyle({ type: 'hierarchical', style: 'secondary' }),
            ]}
          >
            {ru}
          </Text>
        )}
      </VStack>
      <Spacer />
      <Button modifiers={[buttonStyle('borderless')]} onPress={onSpeak}>
        <Image systemName="play.circle.fill" modifiers={[foregroundStyle('#007AFF')]} />
      </Button>
      <Button modifiers={[buttonStyle('borderless')]} onPress={onToggleRecord}>
        <Image
          systemName={isRecording ? 'stop.circle.fill' : 'mic.circle.fill'}
          modifiers={[foregroundStyle(isRecording ? '#FF3B30' : '#34C759')]}
        />
      </Button>
    </HStack>
  );
}
