import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-native';
import { View } from 'react-native';
import {
  Accordion,
  AccordionItem,
  AccordionHeader,
  AccordionTrigger,
  AccordionTitleText,
  AccordionIcon,
  AccordionContent,
  AccordionContentText,
} from './index';

const meta: Meta<typeof Accordion> = {
  title: 'Gluestack/Accordion',
  component: Accordion,
  decorators: [
    (Story) => (
      <View className='flex-1 items-center w-full justify-center bg-background px-4'>
        <Story />
      </View>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Accordion>;

export const Default: Story = {
  render: () => (
    <View className="flex-col w-full max-w-md">
      <Accordion size="md" variant="filled" type="single" isCollapsible={true} defaultValue={['item-1']}>
        <AccordionItem value="item-1">
          <AccordionHeader>
            <AccordionTrigger>
              {({ isExpanded }) => (
                <>
                  <AccordionTitleText>How do I use this?</AccordionTitleText>
                  <AccordionIcon />
                </>
              )}
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>
            <AccordionContentText>
              This is a standard accordion item that expands and collapses when you tap it.
            </AccordionContentText>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-2">
          <AccordionHeader>
            <AccordionTrigger>
              {({ isExpanded }) => (
                <>
                  <AccordionTitleText>Is it accessible?</AccordionTitleText>
                  <AccordionIcon />
                </>
              )}
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionContent>
            <AccordionContentText>
              Yes. It adheres to the WAI-ARIA design pattern for accordions.
            </AccordionContentText>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </View>
  ),
};
