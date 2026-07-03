import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-native';
import { Button, ButtonText } from './index';
import { View } from 'react-native';

const meta: Meta<typeof Button> = {
  title: 'Gluestack/Button',
  component: Button,
  decorators: [
    (Story) => (
      <View style={{ padding: 16, alignItems: 'center', justifyContent: 'center', flex: 1 }}>
        <Story />
      </View>
    ),
  ],
  argTypes: {
    variant: {
      options: ['default', 'destructive', 'outline', 'secondary', 'ghost', 'link'],
      control: { type: 'select' },
    },
    size: {
      options: ['default', 'sm', 'lg', 'icon'],
      control: { type: 'select' },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Default: Story = {
  args: {
    variant: 'default',
    size: 'default',
  },
  render: (args) => (
    <View className='flex-1 items-center w-full justify-center bg-background'>
      <Button {...args}>
        <ButtonText>Button</ButtonText>
      </Button>
    </View>
  ),
};
