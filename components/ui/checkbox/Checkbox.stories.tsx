import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-native';
import { View } from 'react-native';
import { Checkbox, CheckboxIndicator, CheckboxLabel, CheckboxIcon } from './index';

const meta: Meta<typeof Checkbox> = {
  title: 'Gluestack/Checkbox',
  component: Checkbox,
  decorators: [
    (Story) => (
      <View className='flex-1 items-center w-full justify-center bg-background px-4'>
        <Story />
      </View>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Checkbox>;

export const Default: Story = {
  render: (args) => (
    <Checkbox {...args} value="default">
      <CheckboxIndicator>
        <CheckboxIcon />
      </CheckboxIndicator>
      <CheckboxLabel>Default</CheckboxLabel>
    </Checkbox>
  ),
};

export const States: Story = {
  render: () => (
    <View className="flex-col items-start justify-center gap-4 w-full max-w-sm">
      <Checkbox value="checked" isChecked>
        <CheckboxIndicator>
          <CheckboxIcon />
        </CheckboxIndicator>
        <CheckboxLabel>Checked</CheckboxLabel>
      </Checkbox>

      <Checkbox value="unchecked" isChecked={false}>
        <CheckboxIndicator>
          <CheckboxIcon />
        </CheckboxIndicator>
        <CheckboxLabel>Unchecked</CheckboxLabel>
      </Checkbox>

      <Checkbox value="invalid" isInvalid>
        <CheckboxIndicator>
          <CheckboxIcon />
        </CheckboxIndicator>
        <CheckboxLabel>Invalid</CheckboxLabel>
      </Checkbox>

      <Checkbox value="disabled" isDisabled>
        <CheckboxIndicator>
          <CheckboxIcon />
        </CheckboxIndicator>
        <CheckboxLabel>Disabled (Unchecked)</CheckboxLabel>
      </Checkbox>

      <Checkbox value="disabled-checked" isDisabled isChecked>
        <CheckboxIndicator>
          <CheckboxIcon />
        </CheckboxIndicator>
        <CheckboxLabel>Disabled (Checked)</CheckboxLabel>
      </Checkbox>
    </View>
  ),
};
