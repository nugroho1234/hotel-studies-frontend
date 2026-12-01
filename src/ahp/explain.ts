// Why an answer was sent back: the chain of two answers in which it is the odd one out. Pure data; the wording is in content.ts.
import { CONFLICT_FACTOR, worstTriangle, type Dim } from './math'

export type Explanation =
  | { kind: 'beyond'; x: Dim; y: Dim; z: Dim; a: number; b: number } // x > y by a and y > z by b, so x should be more than 9 times z, which the scale cannot show
  | { kind: 'route'; i: Dim; k: Dim; j: Dim; ik: number; kj: number; ij: number }
  | { kind: 'weak' } // no chain clearly disagrees (the block is only a little inconsistent): the suggestion alone is shown

const whole = (v: number) => Math.round(v >= 1 ? v : 1 / v)

export function explain(A: number[][], i: Dim, j: Dim): Explanation {
  const t = worstTriangle(A, i, j)
  if (t.gap < Math.log(CONFLICT_FACTOR) - 1e-9) return { kind: 'weak' }
  if (t.raw > 9.0001) return { kind: 'beyond', x: i, y: t.k, z: j, a: whole(t.ik), b: whole(t.kj) }
  if (t.raw < 1 / 9.0001) return { kind: 'beyond', x: j, y: t.k, z: i, a: whole(t.kj), b: whole(t.ik) }
  return { kind: 'route', i, k: t.k, j, ik: t.ik, kj: t.kj, ij: t.ij }
}
