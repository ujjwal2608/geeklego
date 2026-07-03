import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-native';
import { View } from 'react-native';
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogCloseButton,
  AlertDialogFooter,
  AlertDialogBody,
} from './index';
import { Button, ButtonText } from '../button';
import { Text } from '../text';
import { Heading } from '../heading';
import { Icon, CloseIcon } from '../icon';

const meta: Meta<typeof AlertDialog> = {
  title: 'Gluestack/AlertDialog',
  component: AlertDialog,
  decorators: [
    (Story) => (
      <View className='flex-1 items-center w-full justify-center bg-background px-4'>
        <Story />
      </View>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof AlertDialog>;

export const Default: Story = {
  render: () => {
    const [showAlertDialog, setShowAlertDialog] = useState(false);
    return (
      <View className="flex-col items-center justify-center w-full max-w-md">
        <Button onPress={() => setShowAlertDialog(true)}>
          <ButtonText>Delete Account</ButtonText>
        </Button>
        <AlertDialog
          isOpen={showAlertDialog}
          onClose={() => {
            setShowAlertDialog(false);
          }}
        >
          <AlertDialogBackdrop />
          <AlertDialogContent>
            <AlertDialogHeader>
              <Heading className="text-typography-950 font-semibold" size="md">
                Are you sure?
              </Heading>
              <AlertDialogCloseButton>
                <Icon
                  as={CloseIcon}
                  size="sm"
                  className="stroke-background-400 group-[:hover]/alert-dialog-close-button:stroke-background-500 group-[:active]/alert-dialog-close-button:stroke-background-900"
                />
              </AlertDialogCloseButton>
            </AlertDialogHeader>
            <AlertDialogBody className="mt-3 mb-4">
              <Text size="sm">
                This action cannot be undone. This will permanently delete your
                account and remove your data from our servers.
              </Text>
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button
                variant="outline"
                action="secondary"
                onPress={() => {
                  setShowAlertDialog(false);
                }}
                size="sm"
              >
                <ButtonText>Cancel</ButtonText>
              </Button>
              <Button
                size="sm"
                onPress={() => {
                  setShowAlertDialog(false);
                }}
                variant="destructive"
              >
                <ButtonText>Delete</ButtonText>
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </View>
    );
  },
};
