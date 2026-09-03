import { describe, expect, it } from 'vitest'
import { isTrustedLocalRequest } from '../src/index.js'

describe('local route request checks', () => {
  it('accepts the same-origin Harness browser', () => {
    expect(isTrustedLocalRequest('127.0.0.1', '127.0.0.1:3080', undefined, 'same-origin', 'http://127.0.0.1:3080/')).toBe(true)
    expect(isTrustedLocalRequest('::1', 'localhost:3080', 'http://localhost:3080', 'same-origin', undefined)).toBe(true)
    expect(isTrustedLocalRequest('::1', '[::1]:3080', 'http://[::1]:3080', 'same-origin', undefined)).toBe(true)
  })

  it('accepts a configured trusted host behind a loopback reverse proxy', () => {
    const trusted = ['dsh.example.test']
    expect(isTrustedLocalRequest('127.0.0.1', 'dsh.example.test', 'https://dsh.example.test', 'same-origin', undefined, trusted)).toBe(true)
    expect(isTrustedLocalRequest('192.168.1.5', 'dsh.example.test', 'https://dsh.example.test', 'same-origin', undefined, trusted)).toBe(false)
    expect(isTrustedLocalRequest('127.0.0.1', 'other.example.test', 'https://other.example.test', 'same-origin', undefined, trusted)).toBe(false)
    expect(isTrustedLocalRequest('127.0.0.1', 'dsh.example.test', 'https://dsh.example.test', 'same-origin', undefined)).toBe(false)
  })

  it('rejects remote and cross-site callers', () => {
    expect(isTrustedLocalRequest('192.168.1.5', '127.0.0.1:3080', undefined, 'same-origin', undefined)).toBe(false)
    expect(isTrustedLocalRequest('127.0.0.1', '127.0.0.1:3080', 'https://evil.example', 'cross-site', undefined)).toBe(false)
    expect(isTrustedLocalRequest('127.0.0.1', '127.0.0.1:3080', 'https://evil.example', undefined, undefined)).toBe(false)
    expect(isTrustedLocalRequest('127.0.0.1', 'evil.example:3080', 'http://evil.example:3080', 'same-origin', undefined)).toBe(false)
  })
})
