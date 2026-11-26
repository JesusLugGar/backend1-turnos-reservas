import js from '@eslint/js';
import globals from 'globals';
import prettierRecommended from 'eslint-plugin-prettier/recommended';
import { defineConfig } from 'eslint/config';

export default defineConfig([
    js.configs.recommended,
    prettierRecommended,
    {
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: globals.node,
        },
        rules: {
            'no-unused-vars': ['error', { ignoreRestSiblings: true }],
            complexity: ['warn', 5],
            'max-depth': ['warn', 2],
            'prettier/prettier': [
                'error',
                { endOfLine: 'auto', singleQuote: true, tabWidth: 4 },
            ],
        },
    },
]);
