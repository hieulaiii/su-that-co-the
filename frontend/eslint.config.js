// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

module.exports = defineConfig([
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      // --- Phong cách Angular hiện đại (signal-first, function-based) ---
      '@angular-eslint/prefer-inject': 'error', // inject() thay cho constructor injection
      '@angular-eslint/prefer-signals': 'error', // input()/output()/viewChild() thay decorator
      '@angular-eslint/prefer-output-readonly': 'error',
      '@angular-eslint/no-host-metadata-property': 'off', // ta CỐ Ý dùng `host: {}` thay @HostBinding
      '@angular-eslint/use-lifecycle-interface': 'error',
      // --- An toàn ---
      'no-eval': 'error', // SPEC: biểu thức `when` phải dùng parser riêng, không eval
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      // --- Chất lượng ---
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': 'off',
      eqeqeq: ['error', 'always'],
      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'app',
          style: 'camelCase',
        },
      ],
      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: 'app',
          style: 'kebab-case',
        },
      ],
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {
      '@angular-eslint/template/prefer-control-flow': 'error', // @if/@for thay *ngIf/*ngFor
      '@angular-eslint/template/prefer-self-closing-tags': 'error',
      '@angular-eslint/template/no-call-expression': 'off', // gọi signal() trong template là bình thường
    },
  },
]);
