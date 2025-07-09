// metro.config.js
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://facebook.github.io/metro/docs/configuration
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {
  resolver: {
    // Add 'mjs' to the list of source extensions that Metro should resolve.
    // This is crucial for packages like 'apollo-upload-client' that use .mjs files.
    sourceExts: ['js', 'jsx', 'ts', 'tsx', 'json', 'mjs'],
    
    // Ensure Metro correctly resolves packages that use the 'exports' field
    // by explicitly listing main fields to check. 'module' often points to ESM.
    // This helps resolve issues where the default resolution might fail due to strict exports.
    resolverMainFields: ['browser', 'module', 'main'],
  },
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);

