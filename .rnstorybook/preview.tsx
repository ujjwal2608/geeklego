import type { Preview } from '@storybook/react-native';
import { GluestackUIProvider } from '../components/ui/gluestack-ui-provider';
import '../global.css';

const preview: Preview = {
  decorators: [
    (Story) => (
      <GluestackUIProvider mode="light">
        <Story />
      </GluestackUIProvider>
    ),
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
};

export default preview;
