import type { KnipConfig } from 'knip'

const config: KnipConfig = {
  entry: [
    'src/app/**/{layout,page,route}.{ts,tsx}',
    'src/**/*.test.ts',
    'scripts/**/*.mjs',
    'drizzle.config.ts',
    'eslint.config.mjs',
    'next.config.ts',
    'postcss.config.mjs',
    'vitest.config.ts'
  ],
  project: ['src/**/*.{ts,tsx}', 'scripts/**/*.mjs', '*.{ts,mjs}'],
  ignore: ['src/data/generated/**', 'drizzle/**'],
  ignoreDependencies: ['@types/.+']
}

export default config
