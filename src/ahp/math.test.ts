import { describe, expect, it } from 'vitest'
import { DIMS, PAIRS, matrixFromAnswers, priorities, type Answer, type Dim } from './math'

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
  it('rejects an incomplete set', () => {
    expect(() => matrixFromAnswers(fixed.slice(0, 9))).toThrow()
  })
})
