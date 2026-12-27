import baseConfig from './jest.config.js'

export default {
  ...baseConfig,
  testMatch: ['<rootDir>/specs/ui/**/*.spec.ts'],
  testPathIgnorePatterns: ['/node_modules/'],
  testTimeout: 60000,
  reporters: ['default', ['jest-html-reporters', { publicPath: './reports/ui', filename: 'report.html' }]]
}
