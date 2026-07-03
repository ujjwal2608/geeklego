import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-native';
import { Button, ButtonText } from './index';
import { View } from 'react-native';

const meta: Meta<typeof Button> = {
  title: 'Gluestack/Button',
  component: Button,
  decorators: [
    (Story) => (
      <View className='flex-1 items-center w-full justify-center bg-background px-4'>
        <Story />
      </View>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Default: Story = {
  args: {
    variant: 'default',
    size: 'default',
  },
  render: (args) => (
    <Button {...args}>
      <ButtonText>Get started</ButtonText>
    </Button>
  ),
};

export const Variants: Story = {
  render: () => (
    <View className="flex-row flex-wrap items-center justify-center gap-3 w-full">
      <Button variant="default"><ButtonText>Default</ButtonText></Button>
      <Button variant="secondary"><ButtonText>Secondary</ButtonText></Button>
      <Button variant="destructive"><ButtonText>Destructive</ButtonText></Button>
      <Button variant="outline"><ButtonText>Outline</ButtonText></Button>
      <Button variant="ghost"><ButtonText>Ghost</ButtonText></Button>
      <Button variant="link"><ButtonText>Link</ButtonText></Button>
    </View>
  ),
};

export const Sizes: Story = {
  render: () => (
    <View className="flex-row flex-wrap items-center justify-center gap-3 w-full">
      <Button size="sm"><ButtonText>Small</ButtonText></Button>
      <Button size="default"><ButtonText>Default</ButtonText></Button>
      <Button size="lg"><ButtonText>Large</ButtonText></Button>
      <Button size="icon"><ButtonText>+</ButtonText></Button>
    </View>
  ),
};

export const Disabled: Story = {
  render: () => (
    <View className="flex-row flex-wrap items-center justify-center gap-3 w-full">
      <Button isDisabled><ButtonText>Default</ButtonText></Button>
      <Button variant="destructive" isDisabled><ButtonText>Destructive</ButtonText></Button>
      <Button variant="outline" isDisabled><ButtonText>Outline</ButtonText></Button>
    </View>
  ),
};
