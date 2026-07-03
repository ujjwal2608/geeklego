import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-native';
import { View } from 'react-native';
import {
  FormControl,
  FormControlLabel,
  FormControlLabelText,
  FormControlLabelAstrick,
  FormControlHelper,
  FormControlHelperText,
  FormControlError,
  FormControlErrorText,
  FormControlErrorIcon,
} from './index';
import { Input, InputField } from '../input';
import { AlertCircle } from 'lucide-react-native';

const meta: Meta<typeof FormControl> = {
  title: 'Gluestack/FormControl',
  component: FormControl,
  decorators: [
    (Story) => (
      <View className='flex-1 items-center w-full justify-center bg-background px-4'>
        <Story />
      </View>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof FormControl>;

export const States: Story = {
  render: () => (
    <View className="flex-col gap-8 w-full max-w-md">
      {/* Valid State */}
      <FormControl>
        <FormControlLabel>
          <FormControlLabelText>Password</FormControlLabelText>
          <FormControlLabelAstrick>*</FormControlLabelAstrick>
        </FormControlLabel>
        <Input>
          <InputField placeholder="Enter your password" type="password" />
        </Input>
        <FormControlHelper>
          <FormControlHelperText>Must be at least 8 characters.</FormControlHelperText>
        </FormControlHelper>
      </FormControl>

      {/* Invalid State */}
      <FormControl isInvalid={true}>
        <FormControlLabel>
          <FormControlLabelText>Password</FormControlLabelText>
          <FormControlLabelAstrick>*</FormControlLabelAstrick>
        </FormControlLabel>
        <Input>
          <InputField placeholder="Enter your password" type="password" />
        </Input>
        <FormControlError>
          <FormControlErrorIcon as={AlertCircle} />
          <FormControlErrorText>Passwords do not match.</FormControlErrorText>
        </FormControlError>
      </FormControl>

      {/* Disabled State */}
      <FormControl isDisabled={true}>
        <FormControlLabel>
          <FormControlLabelText>Password</FormControlLabelText>
          <FormControlLabelAstrick>*</FormControlLabelAstrick>
        </FormControlLabel>
        <Input>
          <InputField placeholder="Enter your password" type="password" />
        </Input>
        <FormControlHelper>
          <FormControlHelperText>This field is disabled.</FormControlHelperText>
        </FormControlHelper>
      </FormControl>
    </View>
  ),
};
