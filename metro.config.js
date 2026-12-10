const { getDefaultConfig } = require("expo/metro-config");
const { withNativewind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);
// expo-sqlite's web worker imports its SQLite binary as a Metro asset.
config.resolver.assetExts = [...new Set([...config.resolver.assetExts, "wasm"])];

module.exports = withNativewind(config, {
  inlineVariables: false,
  globalClassNamePolyfill: false,
});
