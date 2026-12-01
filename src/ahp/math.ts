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
/** The scale stops at 9, so a route that implies more than 9 times (7 x 7) agrees with an answer of 9. */
const capped = (x: number) => Math.min(9, Math.max(1 / 9, x))
const CUT = Math.log(CONFLICT_FACTOR) - 1e-9
export const gapOf = (route: number, answer: number) => Math.abs(Math.log(capped(route) / answer))

export type Triangle = { k: Dim; ik: number; kj: number; ij: number; raw: number; implied: number; gap: number }

/**
 * The chain in which the answer i-j is the odd one out: the third dimension k whose route i-k-j disagrees most with it.
 * `raw` = a_ik * a_kj is what the route says i versus j should be (it can be beyond 9); `implied` is raw held to the scale; gap = |ln(implied / a_ij)|.
 */
export function worstTriangle(A: number[][], i: Dim, j: Dim): Triangle {
  const x = DIMS.indexOf(i)
  const y = DIMS.indexOf(j)
  let best: Triangle | null = null
  DIMS.forEach((k, z) => {
    if (z === x || z === y) return
    const raw = A[x][z] * A[z][y]
    const gap = gapOf(raw, A[x][y])
    if (!best || gap > best.gap) best = { k, ik: A[x][z], kj: A[z][y], ij: A[x][y], raw, implied: capped(raw), gap }
  })
  return best!
}

/** What the expert's other answers suggest for i versus j: the ratio of the block's priority weights, rounded to the 1-9 scale (above 1 favours i, below 1 favours j). Never beyond 9. */
export function suggestion(A: number[][], i: Dim, j: Dim): number {
  const { weights: w } = priorities(A)
  const r = w[DIMS.indexOf(i)] / w[DIMS.indexOf(j)]
  const n = Math.min(9, Math.max(1, Math.round(r >= 1 ? r : 1 / r)))
  return r >= 1 ? n : 1 / n
}

/**
 * The answers to send back. A clash is a triangle of three dimensions in which an answer is the odd one out against the route through the other two
 * (by CONFLICT_FACTOR or more, the route held to the 1-9 scale). One wrong answer is the odd one out in several triangles, so the answer that is odd in the
 * most clashes is flagged first and those clashes count as resolved; this repeats. When no answer is odd in two or more of the remaining clashes, the odd
 * answers of each are all flagged. If the consistency ratio is high but there is no clash, the REVIEW_COUNT worst answers are flagged. Layout order.
 */
export function answersToReview(A: number[][]): [Dim, Dim][] {
  const idx = (a: number, b: number) => PAIRS.findIndex(([p, q]) => DIMS.indexOf(p) === Math.min(a, b) && DIMS.indexOf(q) === Math.max(a, b))
  let open: { odd: number[] }[] = []
  for (let x = 0; x < 5; x++) for (let y = x + 1; y < 5; y++) for (let z = y + 1; z < 5; z++) {
    const legs: [number, number] [] = [[x, y], [y, z], [x, z]]
    const route = [A[x][z] * A[z][y], A[y][x] * A[x][z], A[x][y] * A[y][z]] // each leg against the route through the third dimension
    const odd = legs.filter(([p, q], n) => gapOf(route[n], A[p][q]) >= CUT).map(([p, q]) => idx(p, q))
    if (odd.length) open.push({ odd })
  }
  const flagged = new Set<number>()
  while (open.length) {
    const count = new Map<number, number>()
    for (const t of open) for (const q of t.odd) count.set(q, (count.get(q) ?? 0) + 1)
    const [best, n] = [...count.entries()].sort((p, q) => q[1] - p[1] || p[0] - q[0])[0]
    if (n < 2) { open.forEach((t) => t.odd.forEach((q) => flagged.add(q))); break }
    flagged.add(best)
    open = open.filter((t) => !t.odd.includes(best))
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

/** The dimension an answer favours, or null for an equal answer (equal answers are ignored by the direction check). */
const winnerOf = (a: Answer): [Dim, Dim] | null => (a.favours === 'equal' ? null : a.favours === 'i' ? [a.pair_i, a.pair_j] : [a.pair_j, a.pair_i])

/**
 * Triads of three dimensions that the answer to `pair` turns into a loop. The new answer says w > l; the other two answers say l > k and k > w, so
 * together they imply l > k > w and the new answer reverses it. All three pairs must be answered and none may be equal. Returns the triad (layout
 * order) and the order the earlier answers imply.
 */
export function directionLoops(answers: Answer[], pair: [Dim, Dim]): { triad: string; order: [Dim, Dim, Dim] }[] {
  const win = (x: Dim, y: Dim) => {
    const a = answers.find((r) => (r.pair_i === x && r.pair_j === y) || (r.pair_i === y && r.pair_j === x))
    return a ? winnerOf(a) : null
  }
  const mine = win(pair[0], pair[1])
  if (!mine) return []
  const [w, l] = mine
  return DIMS.filter((k) => k !== w && k !== l).flatMap((k) => {
    const lk = win(l, k)
    const kw = win(k, w)
    if (!lk || !kw || lk[0] !== l || kw[0] !== k) return []
    const triad = [w, l, k].sort((p, q) => DIMS.indexOf(p) - DIMS.indexOf(q)).join('-')
    return [{ triad, order: [l, k, w] as [Dim, Dim, Dim] }]
  })
}

/** The loops that have not had their note yet; marks them as shown, so a triad gets its note once. */
export function newDirectionNotes(answers: Answer[], pair: [Dim, Dim], shown: Set<string>) {
  const fresh = directionLoops(answers, pair).filter((l) => !shown.has(l.triad))
  fresh.forEach((l) => shown.add(l.triad))
  return fresh
}
