const { withStorybook } = require('@storybook/react-native/withStorybook');
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);
module.exports = withStorybook(withNativeWind(config, { input: './design-system/v2/native.css', inlineRem: 16 }));
