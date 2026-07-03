import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-native';
import { View } from 'react-native';
import { Input, InputField } from './index';

const meta: Meta<typeof Input> = {
  title: 'Gluestack/Input',
  component: Input,
  decorators: [
    (Story) => (
      <View className='flex-1 items-center w-full justify-center bg-background px-4'>
        <Story />
      </View>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {
  render: (args) => (
    <Input {...args}>
      <InputField placeholder="Enter text here..." />
    </Input>
  ),
};

export const States: Story = {
  render: () => (
    <View className="flex-col items-center justify-center gap-4 w-full max-w-md">
      <Input>
        <InputField placeholder="Default input..." />
      </Input>

      <Input isInvalid>
        <InputField placeholder="Invalid input..." />
      </Input>

      <Input isDisabled>
        <InputField placeholder="Disabled input..." />
      </Input>
    </View>
  ),
};
