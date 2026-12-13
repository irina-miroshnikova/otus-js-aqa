import { test, expect } from '@jest/globals'

test('CI negative scenario: intentional failure', () => {
  expect(1).toBe(2)
})
