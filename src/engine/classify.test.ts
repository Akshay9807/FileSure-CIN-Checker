import { describe, expect, it } from 'vitest'
import { classify } from './classify.ts'

/** Starts with a letter, then digits, to reach an exact length. */
const ofLength = (length: number) => 'A'.padEnd(length, '1')

describe('classify', () => {
  it.each([
    [5, 'unrecognised'],
    [6, 'LLPIN'],
    [8, 'LLPIN'],
    [9, 'unrecognised'],
    [17, 'unrecognised'],
    [18, 'CIN'],
    [24, 'CIN'],
    [25, 'unrecognised'],
  ])('reads %i characters as %s', (length, kind) => {
    expect(classify(ofLength(length))).toBe(kind)
  })

  it.each([
    ['U72200TS2024PTC190046', 'CIN'],
    ['U72200-TS-2024-PTC-190046', 'CIN'],
    ['U 7 2 2 0 0 T S 2 0 2 4 P T C 1 9 0 0 4 6', 'CIN'],
    ['AAB-2602', 'LLPIN'],
    ['AAB2602', 'LLPIN'],
    ['A A B - 2 6 0 2', 'LLPIN'],
  ])('ignores separators when counting %s', (text, kind) => {
    expect(classify(text)).toBe(kind)
  })

  it.each(['F00123', 'F-00123', 'F 00123'])('recognises the foreign company number %s', (text) => {
    expect(classify(text)).toBe('foreign-company')
  })

  it.each(['F0012', 'F001234', 'G00123', 'FA0123'])('does not treat %s as a foreign company number', (text) => {
    expect(classify(text)).not.toBe('foreign-company')
  })

  it.each([
    'HELLO',
    'COMPANY',
    '1234567',
    '123456789012345678901',
    'ABCDEFGHIJKLMNOPQRSTU',
    '---',
    '\u0967\u0968\u0969\u096A\u096B\u096C\u096D',
  ])('does not recognise %s without both letters and digits', (text) => {
    expect(classify(text)).toBe('unrecognised')
  })

  it.each([
    'AAB-2602 AAC-1234',
    'AAB-2602,AAC-1234',
    'AAB-2602 AAC-1234 AAD-5678', // 21 characters without separators, like a CIN
    'U72200TS2024PTC190046\tL17110MH1973PLC019786',
    'U72200TS2024PTC190046; AAB-2602',
  ])('notices several identifiers in "%s"', (text) => {
    expect(classify(text)).toBe('several-identifiers')
  })
})
