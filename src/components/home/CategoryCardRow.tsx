import React from 'react';
import { VStack, HStack, Text, Spacer, Image, NavigationLink } from '@expo/ui/swift-ui';
import {
  foregroundStyle,
  font,
  padding,
  background,
  cornerRadius,
  frame,
} from '@expo/ui/swift-ui/modifiers';
import { CategoryMeta } from '../../config/categories';

interface CategoryCardRowProps {
  readonly category: CategoryMeta;
  readonly done: number;
  readonly total: number;
}

export function CategoryCardRow({ category, done, total }: CategoryCardRowProps) {
  const isAllDone = total > 0 && done === total;

  return (
    <NavigationLink value={`cat-${category.id}`}>
      <HStack spacing={12} modifiers={[padding({ vertical: 3 })]}>
        <VStack
          modifiers={[
            frame({ width: 32, height: 32 }),
            background(category.color),
            cornerRadius(8),
          ]}
        >
          <Image
            systemName={category.icon}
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
            {category.title}
          </Text>
          <Text
            modifiers={[
              font({ textStyle: 'caption' }),
              foregroundStyle({ type: 'hierarchical', style: 'secondary' }),
            ]}
          >
            {category.subtitle}
          </Text>
        </VStack>

        <Spacer />

        <Text
          modifiers={[
            font({ textStyle: 'subheadline', weight: 'medium' }),
            foregroundStyle(
              isAllDone ? '#34C759' : { type: 'hierarchical', style: 'secondary' }
            ),
          ]}
        >
          {done}/{total}
        </Text>
      </HStack>
    </NavigationLink>
  );
}
