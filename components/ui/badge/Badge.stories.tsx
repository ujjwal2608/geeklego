import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-native';
import { Badge, BadgeText } from './index';
import { View } from 'react-native';

const meta: Meta<typeof Badge> = {
  title: 'Gluestack/Badge',
  component: Badge,
  decorators: [
    (Story) => (
      <View style={{ padding: 16, alignItems: 'center', justifyContent: 'center', flex: 1 }}>
        <Story />
      </View>
    ),
  ],
  argTypes: {
    variant: {
      options: ['default', 'secondary', 'destructive', 'outline'],
      control: { type: 'select' },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Badge>;

export const Default: Story = {
  args: {
    variant: 'default',
  },
  render: (args) => (
    <Badge {...args}>
      <BadgeText>Badge</BadgeText>
    </Badge>
  ),
};
