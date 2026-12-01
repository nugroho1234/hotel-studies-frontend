import { describe, expect, it } from 'vitest'
import { PAIRS, answersToReview, gapOf, matrixFromAnswers, priorities, suggestion, worstTriangle, type Answer } from './math'
import { explain } from './explain'
import { TEXT } from './content'

const build = (f: (i: string, j: string) => ['i' | 'j' | 'equal', number]): Answer[] => PAIRS.map(([i, j]) => ({ pair_i: i, pair_j: j, favours: f(i, j)[0], intensity: f(i, j)[1] }))
// consistent matrix from weights TAN 4, REL 2, others 1, with one answer replaced
const base: Record<string, number> = { TAN: 4, REL: 2, RES: 1, ASR: 1, EMP: 1 }
const consistent = (over: Record<string, ['i' | 'j' | 'equal', number]> = {}) =>
  build((i, j) => over[`${i}-${j}`] ?? (base[i] > base[j] ? ['i', base[i] / base[j]] : base[i] < base[j] ? ['j', base[j] / base[i]] : ['equal', 1]))

describe('the 1-9 cap', () => {
  it('a route beyond 9 agrees with an answer of 9 and disagrees with a small answer', () => {
    expect(gapOf(49, 9)).toBeCloseTo(0)
    expect(gapOf(1 / 49, 1 / 9)).toBeCloseTo(0)
    expect(gapOf(49, 2)).toBeGreaterThan(Math.log(3))
    expect(gapOf(9, 3)).toBeCloseTo(Math.log(3))
  })
  it('a strict ranking whose far pair is 9 is not a clash on that triangle', () => {
    // TAN > REL by 7, REL > RES by 7, TAN > RES by 9; every other pair equal
    const A = matrixFromAnswers(build((i, j) => (i === 'TAN' && j === 'REL' ? ['i', 7] : i === 'REL' && j === 'RES' ? ['i', 7] : i === 'TAN' && j === 'RES' ? ['i', 9] : ['equal', 1])))
    expect(worstTriangle(A, 'TAN', 'RES').raw).toBeGreaterThanOrEqual(1) // (the worst chain of this answer is another one; the one via REL is checked next)
    expect(gapOf(A[0][1] * A[1][2], A[0][2])).toBeCloseTo(0) // via REL: capped 49 = 9
  })
})

describe('the chain in which the flagged answer is the odd one out', () => {
  it('says "more than 9 times" when the chain goes beyond the scale and the answer is small', () => {
    // TAN > REL by 7, REL > RES by 7, but TAN vs RES answered 2
    const A = matrixFromAnswers(build((i, j) => (i === 'TAN' && j === 'REL' ? ['i', 7] : i === 'REL' && j === 'RES' ? ['i', 7] : i === 'TAN' && j === 'RES' ? ['i', 2] : ['equal', 1])))
    const e = explain(A, 'TAN', 'RES')
    expect(e).toEqual({ kind: 'beyond', x: 'TAN', y: 'REL', z: 'RES', a: 7, b: 7 })
    const text = TEXT.en.beyondScale('Tangibles', 'Reliability', 'Responsiveness', 7, 7)
    expect(text).toBe("Tangibles > Reliability (7) and Reliability > Responsiveness (7) together mean Tangibles should be more than 9 times Responsiveness, which the scale can't show. Please make one of these smaller.")
  })
  it('orients the chain from the winner when the answer goes the other way', () => {
    // RES > REL by 7 and REL > TAN by 7 mean RES should be beyond 9 times TAN; the answer for TAN vs RES is 'TAN by 2'
    const A = matrixFromAnswers(build((i, j) => (i === 'REL' && j === 'RES' ? ['j', 7] : i === 'TAN' && j === 'REL' ? ['j', 7] : i === 'TAN' && j === 'RES' ? ['i', 2] : ['equal', 1])))
    expect(explain(A, 'TAN', 'RES')).toEqual({ kind: 'beyond', x: 'RES', y: 'REL', z: 'TAN', a: 7, b: 7 })
  })
  it('gives a plain route when the chain stays inside the scale', () => {
    const A = matrixFromAnswers(consistent({ 'REL-ASR': ['j', 7] }))
    const e = explain(A, 'REL', 'ASR')
    expect(e.kind).toBe('route')
    if (e.kind === 'route') expect(e.ij).toBeCloseTo(1 / 7)
  })
  it('is "weak" when no chain clearly disagrees', () => {
    expect(explain(matrixFromAnswers(consistent()), 'TAN', 'REL').kind).toBe('weak')
  })
})

describe('the suggestion from all answers in the block', () => {
  it('moves a single wrong answer toward the truth (the block pulls the weights, so it need not reach it)', () => {
    const A = matrixFromAnswers(consistent({ 'REL-ASR': ['j', 7] })) // truth: REL is 2 times ASR; answered ASR 7 times REL
    const s = suggestion(A, 'REL', 'ASR')
    expect(Math.abs(Math.log(s / 2))).toBeLessThan(Math.abs(Math.log(1 / 7 / 2)))
  })
  it('is exact for a consistent matrix, and never beyond 9', () => {
    const A = matrixFromAnswers(consistent())
    expect(suggestion(A, 'TAN', 'REL')).toBeCloseTo(2)
    expect(suggestion(A, 'TAN', 'EMP')).toBeCloseTo(4)
    expect(suggestion(A, 'EMP', 'TAN')).toBeCloseTo(1 / 4)
    const extreme = matrixFromAnswers(build((i) => (i === 'TAN' ? ['i', 9] : ['equal', 1])))
    expect(suggestion(extreme, 'TAN', 'REL')).toBeLessThanOrEqual(9)
    expect(Math.abs(Math.log(suggestion(extreme, 'REL', 'TAN')))).toBeLessThanOrEqual(Math.log(9) + 1e-9)
  })
  it('is worded as information, not an instruction', () => {
    expect(TEXT.en.suggestLine('X')).toBe('Your other answers suggest about X. You can change your answer or keep it.')
    expect(TEXT.id.suggestLine('X')).toContain('menunjukkan sekitar X')
  })
})

describe('which answers are flagged', () => {
  it('flags only the broken answer when it sits in several clashes', () => {
    expect(answersToReview(matrixFromAnswers(consistent({ 'REL-ASR': ['j', 7] }))).map((p) => p.join('-'))).toEqual(['REL-ASR'])
  })
  it('flags the odd answers of a clash that cannot be traced to one answer', () => {
    const f: Record<string, ['i' | 'j' | 'equal', number]> = { 'TAN-REL': ['i', 3], 'REL-RES': ['i', 3], 'TAN-RES': ['j', 3] }
    expect(answersToReview(matrixFromAnswers(build((i, j) => f[`${i}-${j}`] ?? ['equal', 1]))).map((p) => p.join('-'))).toEqual(['TAN-REL', 'TAN-RES', 'REL-RES'])
  })
  it('stacked 7s and 9s alone (a strict ranking) are not called clashes by the cap rule', () => {
    const w = [9, 3, 1, 1, 1]
    const A = matrixFromAnswers(build((i, j) => { const a = w[['TAN', 'REL', 'RES', 'ASR', 'EMP'].indexOf(i)], b = w[['TAN', 'REL', 'RES', 'ASR', 'EMP'].indexOf(j)]; return a > b ? ['i', a / b] : a < b ? ['j', b / a] : ['equal', 1] }))
    expect(Math.abs(priorities(A).cr)).toBeLessThan(1e-9)
  })
})

describe('instructions', () => {
  it('both languages carry the "fit together" sentence', () => {
    expect(TEXT.en.fitTogether).toBe('Your answers should fit together: if A is 3 times as important as B, and B is 3 times as important as C, then A should be about 9 times as important as C.')
    expect(TEXT.id.fitTogether).toContain('A tiga kali lebih penting daripada B')
    expect(TEXT.id.fitTogether).toContain('sekitar sembilan kali')
  })
})
