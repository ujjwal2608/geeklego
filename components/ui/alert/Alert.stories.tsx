import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-native';
import { View } from 'react-native';
import { Alert, AlertText, AlertIcon } from './index';

const meta: Meta<typeof Alert> = {
  title: 'Gluestack/Alert',
  component: Alert,
  decorators: [
    (Story) => (
      <View className='flex-1 items-center w-full justify-center bg-background px-4'>
        <Story />
      </View>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Alert>;

export const Default: Story = {
  args: {
    variant: 'default',
  },
  render: (args) => (
    <Alert {...args}>
      <AlertIcon />
      <AlertText>This is a default alert!</AlertText>
    </Alert>
  ),
};

export const Variants: Story = {
  render: () => (
    <View className="flex-col items-center justify-center gap-4 w-full max-w-md">
      <Alert variant="default">
        <AlertIcon />
        <AlertText>This is a default alert!</AlertText>
      </Alert>

      <Alert variant="destructive">
        <AlertIcon />
        <AlertText>This is a destructive alert!</AlertText>
      </Alert>
    </View>
  ),
};
