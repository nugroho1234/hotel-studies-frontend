import { describe, expect, it } from 'vitest'
import { directionLoops, newDirectionNotes, type Answer, type Dim } from './math'
import { TEXT } from './content'

const a = (i: Dim, j: Dim, favours: Answer['favours'], intensity = 3): Answer => ({ pair_i: i, pair_j: j, favours, intensity: favours === 'equal' ? 1 : intensity })

describe('echo sentence', () => {
  const labels = { 1: 'equally', 2: 'between equally and moderately', 3: 'moderately', 4: 'between moderately and strongly', 5: 'strongly', 6: 'between strongly and very strongly', 7: 'very strongly', 8: 'between very strongly and extremely', 9: 'extremely' }
  it('names Saaty\'s label for every value, whichever side wins', () => {
    for (let n = 2; n <= 9; n++) {
      expect(TEXT.en.echo('Reliability', 'Responsiveness', n)).toBe(`You said: Reliability is ${labels[n as 2]} more important than Responsiveness.`)
      expect(TEXT.en.echo('Responsiveness', 'Reliability', n)).toBe(`You said: Responsiveness is ${labels[n as 2]} more important than Reliability.`)
    }
  })
  it('says equal for 1, the same from either side', () => {
    expect(TEXT.en.echoEqual('Reliability', 'Responsiveness')).toBe('You said: Reliability and Responsiveness are equally important.')
    expect(TEXT.en.echoEqual('Responsiveness', 'Reliability')).toBe('You said: Responsiveness and Reliability are equally important.')
  })
  it('has an Indonesian sentence for all values and never calls an answer wrong or invalid', () => {
    for (let n = 2; n <= 9; n++) expect(TEXT.id.echo('A', 'B', n)).toMatch(/^Jawaban Bapak\/Ibu: A .+ lebih penting daripada B\.$/)
    for (const lang of ['en', 'id'] as const) for (const s of [TEXT[lang].directionNote('A', 'B', 'C'), TEXT[lang].echo('A', 'B', 5)]) expect(s).not.toMatch(/invalid|wrong|salah|tidak valid/i)
  })
})

describe('direction check', () => {
  // earlier answers: TAN > REL and REL > RES, so TAN > REL > RES
  const earlier = [a('TAN', 'REL', 'i'), a('REL', 'RES', 'i')]
  it('flags the reversal and names the implied order', () => {
    const rows = [...earlier, a('TAN', 'RES', 'j')]
    expect(directionLoops(rows, ['TAN', 'RES'])).toEqual([{ triad: 'TAN-REL-RES', order: ['TAN', 'REL', 'RES'] }])
  })
  it('is quiet when the new answer agrees, whatever the size of the numbers', () => {
    expect(directionLoops([...earlier, a('TAN', 'RES', 'i', 9)], ['TAN', 'RES'])).toEqual([])
    expect(directionLoops([a('TAN', 'REL', 'i', 9), a('REL', 'RES', 'i', 9), a('TAN', 'RES', 'i', 2)], ['TAN', 'RES'])).toEqual([])
  })
  it('works when the loop is closed by any of the three answers', () => {
    // last answer is REL-RES = RES > REL, against TAN > REL and TAN... no: TAN > REL, RES > TAN means RES > TAN > REL; new REL > RES reverses it
    const rows = [a('TAN', 'REL', 'i'), a('TAN', 'RES', 'j'), a('REL', 'RES', 'i')]
    expect(directionLoops(rows, ['REL', 'RES'])).toEqual([{ triad: 'TAN-REL-RES', order: ['RES', 'TAN', 'REL'] }])
  })
  it('ignores ties: an equal answer anywhere in the triad gives no note', () => {
    expect(directionLoops([...earlier, a('TAN', 'RES', 'equal')], ['TAN', 'RES'])).toEqual([])
    expect(directionLoops([a('TAN', 'REL', 'equal'), a('REL', 'RES', 'i'), a('TAN', 'RES', 'j')], ['TAN', 'RES'])).toEqual([])
    expect(directionLoops([a('TAN', 'REL', 'i'), a('REL', 'RES', 'equal'), a('TAN', 'RES', 'j')], ['TAN', 'RES'])).toEqual([])
  })
  it('waits until all three pairs are answered', () => {
    expect(directionLoops([a('TAN', 'REL', 'i'), a('TAN', 'RES', 'j')], ['TAN', 'RES'])).toEqual([])
  })
  it('can find several triads, each with its own key', () => {
    const rows = [a('TAN', 'REL', 'i'), a('REL', 'RES', 'i'), a('REL', 'ASR', 'i'), a('TAN', 'ASR', 'j'), a('TAN', 'RES', 'j')]
    expect(directionLoops(rows, ['TAN', 'ASR']).map((l) => l.triad)).toEqual(['TAN-REL-ASR'])
    expect(directionLoops(rows, ['TAN', 'RES']).map((l) => l.triad)).toEqual(['TAN-REL-RES'])
  })
  it('shows the note once per triad, even if the expert reverses again', () => {
    const shown = new Set<string>()
    const rows = [...earlier, a('TAN', 'RES', 'j')]
    expect(newDirectionNotes(rows, ['TAN', 'RES'], shown).map((l) => l.triad)).toEqual(['TAN-REL-RES'])
    expect(newDirectionNotes(rows, ['TAN', 'RES'], shown)).toEqual([])
    expect(newDirectionNotes([...earlier, a('TAN', 'RES', 'j', 5)], ['TAN', 'RES'], shown)).toEqual([])
  })
})
