module.exports = function (api) {
    api.cache(true);
    return {
      presets: [
        ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      ],
      plugins: [
        [
          'module-resolver',
          {
            root: ['.'],
            alias: {
              '@': './src',
              '@app': './app',
              '@assets': './assets',
            },
          },
        ],
        // Must be last — Reanimated's worklet transform needs to run after all
        // other babel transforms.
        'react-native-reanimated/plugin',
      ],
    };
  };