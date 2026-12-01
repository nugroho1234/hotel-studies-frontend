import { describe, expect, it } from 'vitest'
import { DIMS, PAIRS, answersToReview, matrixFromAnswers, priorities, worstTriangle, type Answer, type Dim } from './math'

// Same matrix and expected numbers as backend/tests/test_ahp.py.
const FIXED: Record<string, ['i' | 'j', number]> = {
  'TAN-REL': ['i', 3], 'TAN-RES': ['i', 5], 'TAN-ASR': ['i', 7], 'TAN-EMP': ['i', 9],
  'REL-RES': ['i', 3], 'REL-ASR': ['i', 5], 'REL-EMP': ['i', 7],
  'RES-ASR': ['j', 3], 'RES-EMP': ['i', 2], 'ASR-EMP': ['i', 4],
}
const fixed: Answer[] = PAIRS.map(([i, j]) => ({ pair_i: i, pair_j: j, favours: FIXED[`${i}-${j}`][0], intensity: FIXED[`${i}-${j}`][1] }))

describe('ahp maths', () => {
  it('has the ten pairs in order', () => {
    expect(DIMS).toEqual(['TAN', 'REL', 'RES', 'ASR', 'EMP'])
    expect(PAIRS).toHaveLength(10)
    expect(PAIRS[0]).toEqual(['TAN', 'REL'])
    expect(PAIRS[9]).toEqual(['ASR', 'EMP'])
  })
  it('matches the Python weights and CR on the fixed matrix', () => {
    const { weights, cr } = priorities(matrixFromAnswers(fixed))
    const want = [0.514863, 0.270196, 0.069096, 0.109727, 0.036118]
    weights.forEach((w, k) => expect(w).toBeCloseTo(want[k], 5))
    expect(cr).toBeCloseTo(0.082273, 5)
    const { lambdaMax, ci } = priorities(matrixFromAnswers(fixed))
    expect(ci).toBeCloseTo((lambdaMax - 5) / 4, 12)
    expect(ci / 1.12).toBeCloseTo(cr, 12)
    expect(lambdaMax).toBeGreaterThanOrEqual(5)
  })
  it('gives CR 0 for a consistent matrix', () => {
    const base: Record<Dim, number> = { TAN: 4, REL: 2, RES: 1, ASR: 1, EMP: 1 }
    const a: Answer[] = PAIRS.map(([i, j]) => ({
      pair_i: i, pair_j: j,
      favours: base[i] > base[j] ? 'i' : base[i] < base[j] ? 'j' : 'equal',
      intensity: Math.max(base[i] / base[j], base[j] / base[i]),
    }))
    const { weights, cr } = priorities(matrixFromAnswers(a))
    expect(Math.abs(cr)).toBeLessThan(1e-9)
    expect(weights[0]).toBeCloseTo(0.4444, 4)
  })
  it('flags only the broken answer when it sits in several clashes, and explains it with a route', () => {
    const base: Record<Dim, number> = { TAN: 4, REL: 2, RES: 1, ASR: 1, EMP: 1 }
    const a: Answer[] = PAIRS.map(([i, j]) => ({
      pair_i: i, pair_j: j,
      favours: base[i] > base[j] ? 'i' : base[i] < base[j] ? 'j' : 'equal',
      intensity: Math.max(base[i] / base[j], base[j] / base[i]),
    }))
    const k = a.findIndex((x) => x.pair_i === 'REL' && x.pair_j === 'ASR')
    a[k] = { pair_i: 'REL', pair_j: 'ASR', favours: 'j', intensity: 7 } // truth: REL is 2 times ASR
    const A = matrixFromAnswers(a)
    const flagged = answersToReview(A).map((p) => p.join('-'))
    expect(flagged).toEqual(['REL-ASR'])
    const tri = worstTriangle(A, 'REL', 'ASR')
    expect(tri.gap).toBeGreaterThan(Math.log(3))
    expect(tri.implied).toBeCloseTo(2) // every route says REL is 2 times ASR
    expect(tri.ij).toBeCloseTo(1 / 7)
  })
  it('gives nothing to review for a consistent matrix except the fallback of the worst three', () => {
    const base: Record<Dim, number> = { TAN: 4, REL: 2, RES: 1, ASR: 1, EMP: 1 }
    const a: Answer[] = PAIRS.map(([i, j]) => ({
      pair_i: i, pair_j: j,
      favours: base[i] > base[j] ? 'i' : base[i] < base[j] ? 'j' : 'equal',
      intensity: Math.max(base[i] / base[j], base[j] / base[i]),
    }))
    expect(answersToReview(matrixFromAnswers(a))).toHaveLength(3)
  })
  it('flags all three answers of a clash that cannot be traced to one of them', () => {
    // TAN > REL > RES > TAN, each by 3: one clash, no answer is in two
    const f: Record<string, ['i' | 'j' | 'equal', number]> = Object.fromEntries(PAIRS.map(([i, j]) => [`${i}-${j}`, ['equal', 1]]))
    f['TAN-REL'] = ['i', 3]; f['REL-RES'] = ['i', 3]; f['TAN-RES'] = ['j', 3]
    const a: Answer[] = PAIRS.map(([i, j]) => ({ pair_i: i, pair_j: j, favours: f[`${i}-${j}`][0], intensity: f[`${i}-${j}`][1] }))
    expect(answersToReview(matrixFromAnswers(a)).map((p) => p.join('-'))).toEqual(['TAN-REL', 'TAN-RES', 'REL-RES'])
  })
  it('rejects an incomplete set', () => {
    expect(() => matrixFromAnswers(fixed.slice(0, 9))).toThrow()
  })
})
