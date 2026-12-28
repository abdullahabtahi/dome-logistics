import { afterEach, describe, expect, test, vi } from 'vitest'
import { loadSave, NEW_SAVE, storeSave } from '../yard/save'
import { loadDraft, storeDraft } from './draft'
import { clearNotes, loadNotes, type Note, readNotes, record, writeUp } from './notes'

describe('playtest notes', () => {
  const at = (seconds: number, kind: Note['kind'], detail = ''): Note => ({ at: seconds * 1000, kind, detail })
  const played = [
    at(0, 'open', 'Send'),
    at(20, 'run', 'SELECT a\nFROM b → missing'),
    at(30, 'enter', 'Fix'),
    at(40, 'hint', '1'),
    at(5000, 'open', 'Fix'),
    at(5065, 'enter', 'Done'),
  ]
  test('read as plain text, without counting time away', () => {
    expect(writeUp(played, false)).toBe(
      ['Dome Logistics playtest notes', 'Version: story', 'Started: 1970-01-01 00:00 UTC', 'Time playing: 1:45', 'Finished The fourth parcel: yes', '', 'Send (0:30)', '  Ran: SELECT a FROM b → missing', 'Fix (1:15)', '  Hint: 1', 'Done (0:00)'].join('\n'),
    )
  })
  test('round a time up to the next whole minute', () => {
    expect(writeUp([at(0, 'open', 'Send'), { at: 59_600, kind: 'enter', detail: 'Fix' }], false)).toContain('Time playing: 1:00')
  })
  test('report each mission on its own', () => {
    const intake: Note[] = [{ at: 0, kind: 'enter', detail: 'Send' }, { at: 1000, kind: 'enter', detail: 'Intake Alone' }, { at: 2000, kind: 'enter', detail: 'Intake Done' }]
    const text = writeUp(intake, false)
    expect(text).toContain('Finished The fourth parcel: no')
    expect(text).toContain('Finished The wrong number: yes')
    expect(writeUp(intake.slice(1), false)).not.toContain('The fourth parcel')
  })
  test('say which version was played', () => expect(writeUp(played, true)).toContain('Version: plain'))
  test('explain themselves when empty', () => expect(writeUp([])).toContain('No notes yet'))
  test.each([null, '{"at":1', '{}', '[1, null, {"at":"x"}]'])('ignore damage: %s', (stored) => expect(readNotes(stored)).toEqual([]))
})

describe('browser storage', () => {
  afterEach(() => vi.unstubAllGlobals())
  const stub = () => {
    const kept = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => kept.set(key, value), removeItem: (key: string) => kept.delete(key) })
  }

  test('keeps notes until they are deleted, without touching progress', () => {
    stub()
    storeSave({ ...NEW_SAVE, screen: 'Swap' })
    record('open', 'Swap')
    record('open', 'Swap') // React opens the page twice while developing.
    record('hint', '1')
    expect(loadNotes().map(({ kind }) => kind)).toEqual(['open', 'hint'])
    clearNotes()
    expect(loadNotes()).toEqual([])
    expect(loadSave().screen).toBe('Swap')
  })

  test('the game still works when the browser blocks storage', () => {
    const blocked = () => {
      throw new Error('Storage is blocked')
    }
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, removeItem: blocked })
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    storeSave(NEW_SAVE)
    record('run', 'SELECT 1')
    clearNotes()
    expect(loadSave()).toEqual(NEW_SAVE)
    expect(loadNotes()).toEqual([])
  })
})

describe('unfinished work', () => {
  test('is kept until it is cleared, and never stops the game when storage is blocked', () => {
    const stored = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (key: string) => stored.get(key) ?? null, setItem: (key: string, value: string) => stored.set(key, value), removeItem: (key: string) => stored.delete(key) })
    storeDraft('calls', 'half done')
    expect(loadDraft('calls')).toBe('half done')
    storeDraft('calls', '')
    expect(stored.size).toBe(0)
    vi.stubGlobal('localStorage', undefined)
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(() => storeDraft('calls', 'x')).not.toThrow()
    expect(loadDraft('calls')).toBe('')
  })
})
