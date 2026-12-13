import React from 'react';
import { HStack, Text, Spacer, Image, Button } from '@expo/ui/swift-ui';
import {
  foregroundStyle,
  font,
  padding,
  buttonStyle,
  tint,
} from '@expo/ui/swift-ui/modifiers';

type ImageSymbolName = NonNullable<React.ComponentProps<typeof Image>['systemName']>;

interface ChoiceOptionButtonProps {
  readonly index: number;
  readonly text: string;
  readonly isPicked: boolean;
  readonly isCorrect: boolean;
  readonly onPress: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function ChoiceOptionButton({
  index,
  text,
  isPicked,
  isCorrect,
  onPress,
}: ChoiceOptionButtonProps) {
  let buttonTint: string | undefined;
  let statusIcon: ImageSymbolName = 'circle';

  if (isPicked) {
    buttonTint = isCorrect ? '#34C759' : '#FF3B30';
    statusIcon = isCorrect ? 'checkmark.circle.fill' : 'xmark.circle.fill';
  }

  const letter = OPTION_LETTERS[index] ?? `${index + 1}`;

  return (
    <Button
      modifiers={[
        buttonStyle(isPicked ? 'borderedProminent' : 'bordered'),
        ...(buttonTint ? [tint(buttonTint)] : []),
      ]}
      onPress={onPress}
    >
      <HStack spacing={12} modifiers={[padding({ vertical: 6, horizontal: 4 })]}>
        <Text
          modifiers={[
            font({ textStyle: 'subheadline', weight: 'bold' }),
            foregroundStyle(
              isPicked ? 'white' : { type: 'hierarchical', style: 'secondary' }
            ),
          ]}
        >
          {letter}
        </Text>

        <Text
          modifiers={[
            font({ textStyle: 'body', weight: isPicked ? 'semibold' : 'medium' }),
            foregroundStyle(
              isPicked ? 'white' : { type: 'hierarchical', style: 'primary' }
            ),
          ]}
        >
          {text}
        </Text>

        <Spacer />

        {isPicked && (
          <Image
            systemName={statusIcon}
            modifiers={[font({ textStyle: 'body' }), foregroundStyle('white')]}
          />
        )}
      </HStack>
    </Button>
  );
}
