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

/** An answer is sent back for review when a route through a third dimension disagrees with it by this factor or more. */
export const CONFLICT_FACTOR = 3
/** When the consistency ratio is above the limit but no answer reaches the factor, this many of the worst answers are shown anyway. */
export const REVIEW_COUNT = 3

export type Triangle = { k: Dim; ik: number; kj: number; ij: number; implied: number; gap: number }

/** For the answer i-j: the third dimension k whose route i-k-j disagrees most with it. `implied` = a_ik * a_kj is what the route says i versus j should be; gap = |ln(implied / a_ij)|. */
export function worstTriangle(A: number[][], i: Dim, j: Dim): Triangle {
  const x = DIMS.indexOf(i)
  const y = DIMS.indexOf(j)
  let best: Triangle | null = null
  DIMS.forEach((k, z) => {
    if (z === x || z === y) return
    const implied = A[x][z] * A[z][y]
    const gap = Math.abs(Math.log(implied / A[x][y]))
    if (!best || gap > best.gap) best = { k, ik: A[x][z], kj: A[z][y], ij: A[x][y], implied, gap }
  })
  return best!
}

/**
 * The answers to send back. A clash is a triangle of three dimensions whose answers contradict each other by CONFLICT_FACTOR or more (a_ij * a_jk * a_ki).
 * One wrong answer breaks every triangle it is in, so the answer in the most clashes is flagged first and its clashes are counted as resolved; this repeats.
 * A clash left with all three answers in only one clash cannot be traced to one of them, so its three answers are all flagged. If the consistency ratio is
 * high but no clash reaches the factor, the REVIEW_COUNT worst answers are flagged. Result is in layout order.
 */
export function answersToReview(A: number[][]): [Dim, Dim][] {
  const idx = (a: number, b: number) => PAIRS.findIndex(([p, q]) => DIMS.indexOf(p) === Math.min(a, b) && DIMS.indexOf(q) === Math.max(a, b))
  const cut = Math.log(CONFLICT_FACTOR) - 1e-9
  let open: number[][] = []
  for (let x = 0; x < 5; x++) for (let y = x + 1; y < 5; y++) for (let z = y + 1; z < 5; z++) {
    if (Math.abs(Math.log(A[x][y] * A[y][z] * A[z][x])) >= cut) open.push([idx(x, y), idx(y, z), idx(x, z)])
  }
  const flagged = new Set<number>()
  while (open.length) {
    const count = new Map<number, number>()
    for (const t of open) for (const q of t) count.set(q, (count.get(q) ?? 0) + 1)
    const [best, n] = [...count.entries()].sort((p, q) => q[1] - p[1] || p[0] - q[0])[0]
    if (n < 2) { open.flat().forEach((q) => flagged.add(q)); break }
    flagged.add(best)
    open = open.filter((t) => !t.includes(best))
  }
  if (!flagged.size) {
    PAIRS.map(([i, j], q) => ({ q, gap: worstTriangle(A, i, j).gap })).sort((p, q) => q.gap - p.gap).slice(0, REVIEW_COUNT).forEach((r) => flagged.add(r.q))
  }
  return [...flagged].sort((p, q) => p - q).map((q) => PAIRS[q])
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
