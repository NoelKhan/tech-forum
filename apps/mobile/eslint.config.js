// ESLint loads this file as CommonJS, matching eslint-config-expo's flat config.
const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([expoConfig, globalIgnores(['.expo/', 'dist/'])]);
