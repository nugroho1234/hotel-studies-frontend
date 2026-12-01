// AHP maths. Same rules and fixtures as backend/hotel_study/ahp.py (see its tests): the app uses the consistency ratio to ask for one revision.
export const DIMS = ['TAN', 'REL', 'RES', 'ASR', 'EMP'] as const
export type Dim = (typeof DIMS)[number]
export const PAIRS: [Dim, Dim][] = DIMS.flatMap((a, i) => DIMS.slice(i + 1).map((b) => [a, b] as [Dim, Dim]))
export const RANDOM_INDEX = 1.12
export const CR_LIMIT = 0.1

export type Answer = { pair_i: Dim; pair_j: Dim; favours: 'i' | 'j' | 'equal'; intensity: number }

export function matrixFromAnswers(answers: Answer[]): number[][] {
  if (answers.length !== PAIRS.length) throw new Error('need exactly the ten pairs')
  const A = DIMS.map(() => DIMS.map(() => 1))
  for (const [i, j] of PAIRS) {
    const a = answers.find((x) => x.pair_i === i && x.pair_j === j)
    if (!a) throw new Error(`missing ${i}-${j}`)
    const v = a.favours === 'i' ? a.intensity : a.favours === 'j' ? 1 / a.intensity : 1
    const x = DIMS.indexOf(i)
    const y = DIMS.indexOf(j)
    A[x][y] = v
    A[y][x] = 1 / v
  }
  return A
}

/** Principal eigenvector (sums to 1) by power iteration, and the consistency ratio. */
export function priorities(A: number[][]): { weights: number[]; lambdaMax: number; ci: number; cr: number } {
  const n = A.length
  let w = Array<number>(n).fill(1 / n)
  for (let k = 0; k < 500; k++) {
    const next = A.map((row) => row.reduce((s, a, j) => s + a * w[j], 0))
    const total = next.reduce((s, x) => s + x, 0)
    w = next.map((x) => x / total)
  }
  const aw = A.map((row) => row.reduce((s, a, j) => s + a * w[j], 0))
  const lambda = aw.reduce((s, x, i) => s + x / w[i], 0) / n
  const ci = (lambda - n) / (n - 1)
  return { weights: w, lambdaMax: lambda, ci, cr: ci / RANDOM_INDEX }
}
