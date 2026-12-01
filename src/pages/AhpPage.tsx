import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  ahpConsent, ahpFinishClass, ahpLogDirectionNote, ahpOpen, ahpSaveAnswer, ahpSaveProfile, ahpSetLanguage,
  type AhpAnswerRow, type AhpLayout, type AhpState,
} from '../ahp/api'
import { CONSENT_VERSION, TEXT, type Lang, type Text } from '../ahp/content'
import { CR_LIMIT, DIMS, answersToReview, directionLoops, newDirectionNotes, matrixFromAnswers, priorities, suggestion, type Dim } from '../ahp/math'
import type { Answer } from '../ahp/math'
import { explain } from '../ahp/explain'

type PairSpec = AhpLayout['classes'][string][number]
const key = (c: number, i: string, j: string) => `${c}|${i}|${j}`

/** Latest round of each pair wins (round 2 is the revision). */
function current(rows: AhpAnswerRow[]): Record<string, AhpAnswerRow> {
  const m: Record<string, AhpAnswerRow> = {}
  for (const r of [...rows].sort((a, b) => a.round - b.round)) m[key(r.star_class, r.pair_i, r.pair_j)] = r
  return m
}

export default function AhpPage() {
  const { token = '' } = useParams()
  const [state, setState] = useState<AhpState | null>(null)
  const [err, setErr] = useState<'bad' | 'load' | null>(null)
  const [lang, setLang] = useState<Lang>('id')
  const [declined, setDeclined] = useState(false)
  const [block, setBlock] = useState<{ cls: number; round: 1 | 2 } | null>(null)
  const t = TEXT[lang]

  const reload = useCallback(async () => {
    try {
      const s = await ahpOpen(token)
      setState(s)
      if (s.profile) setLang(s.profile.language)
      setErr(null)
    } catch (e) {
      setErr(e instanceof Error && e.message.includes('invalid link') ? 'bad' : 'load')
    }
  }, [token])
  useEffect(() => { void reload() }, [reload])

  function switchLang(l: Lang) {
    setLang(l)
    if (state?.profile) void ahpSetLanguage(token, l).catch(() => {})
  }

  let body
  if (err === 'bad') body = <p role="alert">{t.badLink}</p>
  else if (err) body = <p role="alert">{t.saveError}</p>
  else if (!state) body = <p>{t.loading}</p>
  else if (declined) body = <p>{t.declined}</p>
  else if (!state.profile) body = <Consent t={t} open={state.open} onAgree={async () => { const s = await ahpConsent(token, CONSENT_VERSION, lang); setState(s); setLang(s.profile?.language ?? lang) }} onDecline={() => setDeclined(true)} />
  else if (!state.profile.profile_saved) body = <Profile t={t} open={state.open} onSave={async (p) => setState(await ahpSaveProfile(token, p))} />
  else if (block) body = <Block key={`${block.cls}-${block.round}`} t={t} token={token} state={state} cls={block.cls} round={block.round} setState={setState}
      onExit={() => setBlock(null)} onFinished={(s, due) => { setState(s); setBlock(due ? { cls: block.cls, round: 2 } : null) }} />
  else body = <Home t={t} state={state} onOpen={(cls, round) => setBlock({ cls, round })} />

  return (
    <main className="ahp">
      <header className="ahp-top">
        <h1>{t.title}</h1>
        <div role="group" aria-label={t.language} className="ahp-lang">
          {(['id', 'en'] as const).map((l) => (
            <button key={l} className={`btn${lang === l ? ' primary' : ''}`} aria-pressed={lang === l} onClick={() => switchLang(l)}>{l.toUpperCase()}</button>
          ))}
        </div>
      </header>
      {state && !state.open && !declined && <p role="status" className="ahp-note">{t.closed}</p>}
      {body}
    </main>
  )
}

function Consent({ t, open, onAgree, onDecline }: { t: Text; open: boolean; onAgree: () => Promise<void>; onDecline: () => void }) {
  const [ok, setOk] = useState(false)
  const [busy, setBusy] = useState(false)
  const [fail, setFail] = useState(false)
  return (
    <section>
      <h2>{t.consentTitle}</h2>
      {t.consent.map((s) => (
        <div key={s.h} className="ahp-sec">
          <h3>{s.h}</h3>
          {s.p && <p>{s.p}</p>}
          {s.ul && <ul>{s.ul.map((x) => <li key={x}>{x}</li>)}</ul>}
        </div>
      ))}
      <label className="ahp-tick"><input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} /> <span>{t.tick}</span></label>
      <div className="ahp-actions">
        <button className="btn primary" disabled={!ok || busy || !open} onClick={async () => { setBusy(true); setFail(false); try { await onAgree() } catch { setFail(true); setBusy(false) } }}>{t.agree}</button>
        <button className="btn" onClick={onDecline}>{t.decline}</button>
      </div>
      {fail && <p role="alert">{t.saveError}</p>}
    </section>
  )
}

function Profile({ t, open, onSave }: { t: Text; open: boolean; onSave: (p: { role: string; years: number; ownClass: number | null; fam: [number, number, number] }) => Promise<void> }) {
  const [role, setRole] = useState('')
  const [years, setYears] = useState('')
  const [own, setOwn] = useState('')
  const [fam, setFam] = useState<(number | null)[]>([null, null, null])
  const [busy, setBusy] = useState(false)
  const [fail, setFail] = useState(false)
  const ready = role && years !== '' && Number(years) >= 0 && fam.every((x) => x !== null)
  return (
    <section>
      <h2>{t.profileTitle}</h2>
      <fieldset><legend>{t.role}</legend>
        {(['manager', 'academic'] as const).map((r) => (
          <label key={r} className="ahp-opt"><input type="radio" name="role" checked={role === r} onChange={() => setRole(r)} /> {t.roles[r]}</label>
        ))}
      </fieldset>
      <label className="ahp-field">{t.years}<input type="number" min={0} max={70} inputMode="numeric" value={years} onChange={(e) => setYears(e.target.value)} /></label>
      <label className="ahp-field">{t.ownClass}
        <select value={own} onChange={(e) => setOwn(e.target.value)}>
          <option value="">{t.ownClassNone}</option>
          {[3, 4, 5].map((n) => <option key={n} value={n}>{t.star(n)}</option>)}
        </select>
      </label>
      {[3, 4, 5].map((n, k) => (
        <fieldset key={n}><legend>{t.familiarity(n)}</legend>
          <div className="ahp-likert">{[1, 2, 3, 4, 5].map((v) => (
            <label key={v} className="ahp-opt"><input type="radio" name={`fam${n}`} checked={fam[k] === v} onChange={() => setFam(fam.map((x, i) => (i === k ? v : x)))} /> {v}</label>
          ))}</div>
        </fieldset>
      ))}
      <div className="ahp-actions">
        <button className="btn primary" disabled={!ready || busy || !open} onClick={async () => {
          setBusy(true); setFail(false)
          try { await onSave({ role, years: Number(years), ownClass: own ? Number(own) : null, fam: fam as [number, number, number] }) } catch { setFail(true); setBusy(false) }
        }}>{t.save}</button>
      </div>
      {fail && <p role="alert">{t.saveError}</p>}
    </section>
  )
}

function Home({ t, state, onOpen }: { t: Text; state: AhpState; onOpen: (cls: number, round: 1 | 2) => void }) {
  const cur = useMemo(() => current(state.answers), [state.answers])
  const rows = state.layout.block_order.map((cls) => {
    const st = state.status.find((s) => s.star_class === cls)
    const n = state.layout.classes[String(cls)].filter((p) => cur[key(cls, p.pair[0], p.pair[1])]).length
    const revise = !!st && st.cr_first > CR_LIMIT && !st.revised
    return { cls, done: !!st && !revise, revise, n }
  })
  const all = rows.every((r) => r.done)
  return (
    <section>
      {all ? <><h2>{t.thanksTitle}</h2><p>{t.thanksText}</p></> : <><h2>{t.homeTitle}</h2><p>{t.homeIntro}</p><p className="ahp-note">{t.fitTogether}</p></>}
      <ul className="ahp-blocks">
        {rows.map((r, k) => (
          <li key={r.cls}>
            <div><strong>{k + 1}. {t.block(r.cls)}</strong><br /><span className="ahp-soft">{r.done ? t.done : r.revise ? t.reviseTitle : r.n ? t.inProgress(r.n) : t.notStarted}</span></div>
            {!r.done && <button className="btn primary" disabled={!state.open} onClick={() => onOpen(r.cls, r.revise ? 2 : 1)}>{r.revise ? t.next : r.n ? t.resume : t.start}</button>}
          </li>
        ))}
      </ul>
    </section>
  )
}

function Block({ t, token, state, cls, round, setState, onExit, onFinished }: {
  t: Text; token: string; state: AhpState; cls: number; round: 1 | 2; setState: (s: AhpState) => void
  onExit: () => void; onFinished: (s: AhpState, due: boolean) => void
}) {
  const allPairs = state.layout.classes[String(cls)]
  // the revision shows only the answers that fit the others worst (chosen when the block was first finished)
  const flagged = state.status.find((s) => s.star_class === cls)?.flagged
  const pairs = round === 2 && flagged ? allPairs.filter((q) => flagged.includes(q.pair.join('-'))) : allPairs
  const cur = useMemo(() => current(state.answers), [state.answers])
  // the review explains each answer from the first-round answers, which do not change while the expert reviews
  const first = useMemo(() => current(state.answers.filter((a) => a.round === 1)), [state.answers])
  const A1 = useMemo(() => (round === 2 && flagged ? matrixFromAnswers(allPairs.map((q) => first[key(cls, q.pair[0], q.pair[1])])) : null), [round, flagged, allPairs, first, cls])
  const firstOpen = round === 2 ? 0 : Math.max(0, pairs.findIndex((p) => !cur[key(cls, p.pair[0], p.pair[1])]))
  const [idx, setIdx] = useState(firstOpen < 0 ? 0 : firstOpen)
  const [busy, setBusy] = useState(false)
  const [fail, setFail] = useState(false)
  const [noted, setNoted] = useState<Record<number, string[]>>({}) // direction notes shown on each question (triads)
  const shown = useRef(new Set<string>()) // each triad gets its note once
  const p = pairs[idx]
  const stored = cur[key(cls, p.pair[0], p.pair[1])]

  // Answers show at once and are saved in the background, so a tap never waits for the network. `unsaved` holds the latest value of each pair until the
  // server has it; `running` stops two saves of one pair from overtaking each other. Finishing the block waits for everything to be saved.
  const unsaved = useRef(new Map<string, { pair_i: Dim; pair_j: Dim; favours: string; intensity: number }>())
  const running = useRef(new Map<string, Promise<void>>())
  const sync = useCallback((k: string): Promise<void> => {
    const inflight = running.current.get(k)
    if (inflight) return inflight
    const loop = (async () => {
      let tries = 0
      while (unsaved.current.has(k)) {
        const v = unsaved.current.get(k)!
        try {
          await ahpSaveAnswer(token, cls, v, round)
          if (unsaved.current.get(k) === v) unsaved.current.delete(k)
          tries = 0
        } catch {
          if (++tries >= 3) { setFail(true); break }
          await new Promise((r) => setTimeout(r, 400 * tries))
        }
      }
    })().finally(() => running.current.delete(k))
    running.current.set(k, loop)
    return loop
  }, [token, cls, round])
  const flush = useCallback(async () => {
    for (const k of [...unsaved.current.keys()]) void sync(k)
    await Promise.all([...running.current.values()])
    return unsaved.current.size === 0
  }, [sync])

  function save(favours: 'i' | 'j' | 'equal', intensity: number, at = p) {
    setFail(false)
    const row = { pair_i: at.pair[0], pair_j: at.pair[1], favours, intensity }
    setState({ ...state, answers: [...state.answers.filter((a) => !(a.star_class === cls && a.pair_i === row.pair_i && a.pair_j === row.pair_j && a.round === round)), { ...row, star_class: cls, round }] })
    const k = `${row.pair_i}|${row.pair_j}`
    unsaved.current.set(k, row)
    void sync(k)
    if (round === 1) {
      // reversed ordering only (size of the numbers is left to the review page); informational, never blocks
      const rows = allPairs.flatMap((q) => { const r = q.pair[0] === row.pair_i && q.pair[1] === row.pair_j ? row : cur[key(cls, q.pair[0], q.pair[1])]; return r ? [r as Answer] : [] })
      const fresh = newDirectionNotes(rows, at.pair, shown.current)
      fresh.forEach((l) => { void ahpLogDirectionNote(token, cls, l.triad, at.pair.join('-'), favours, intensity).catch(() => {}) })
      if (fresh.length) setNoted((n) => ({ ...n, [idx]: [...(n[idx] ?? []), ...fresh.map((l) => l.triad)] }))
    }
  }

  async function next() {
    if (idx < pairs.length - 1) { setIdx(idx + 1); return }
    await finish()
  }

  async function finish() {
    setBusy(true)
    try {
      if (!(await flush())) throw new Error('unsaved')
      const A = matrixFromAnswers(allPairs.map((q) => cur[key(cls, q.pair[0], q.pair[1])]))
      const { cr } = priorities(A)
      const review = round === 1 && cr > CR_LIMIT ? answersToReview(A).map(([a, b]) => `${a}-${b}`) : null
      const { due_revision, ...fresh } = await ahpFinishClass(token, cls, cr, review)
      onFinished(fresh, due_revision)
      return
    } catch { setFail(true) }
    setBusy(false)
  }

  if (round === 2 && flagged && A1) {
    const second = current(state.answers.filter((a) => a.round === 2))
    // every answer of the block can be changed; the flagged ones are highlighted and must each be changed or kept before sending
    const left = pairs.filter((q) => !second[key(cls, q.pair[0], q.pair[1])]).length
    return (
      <section>
        <button className="btn quiet" onClick={onExit}>← {t.homeTitle}</button>
        <div className="ahp-note"><strong>{t.reviseTitle}</strong><p>{t.reviseText}</p></div>
        <p className="ahp-soft">{t.block(cls)}</p>
        <h2>{t.question(cls)}</h2>
        <p className="ahp-soft">{t.allAnswersNote}</p>
        {allPairs.map((q) => {
          const k = key(cls, q.pair[0], q.pair[1])
          return <ReviewCard key={k} t={t} spec={q} A={A1} flagged={flagged.includes(q.pair.join('-'))} before={first[k]} after={second[k]} onPick={(f, n) => save(f, n, q)} />
        })}
        {fail && <p role="alert">{t.saveError} <button className="btn quiet" onClick={() => { setFail(false); void flush().then((ok) => !ok && setFail(true)) }}>{t.retry}</button></p>}
        <div className="ahp-actions">
          <button className="btn primary" disabled={left > 0 || busy} onClick={finish}>{t.sendReview}</button>
          {left > 0 && <span className="ahp-soft" aria-live="polite">{t.reviewLeft(left)}</span>}
        </div>
        <aside className="ahp-defs"><h3>{t.definitionsTitle}</h3>
          <dl>{DIMS.map((d) => <div key={d}><dt>{t.dims[d].name}</dt><dd>{t.dims[d].def}</dd></div>)}</dl>
        </aside>
      </section>
    )
  }

  return (
    <section>
      <button className="btn quiet" onClick={onExit}>← {t.homeTitle}</button>
      {round === 2 && idx === 0 && <div className="ahp-note"><strong>{t.reviseTitle}</strong><p>{t.reviseText}</p></div>}
      {round === 1 && idx === 0 && <p className="ahp-note">{t.fitTogether}</p>}
      <p className="ahp-soft">{t.block(cls)} · {t.pairOf(idx + 1, pairs.length)}</p>
      <div className="ahp-prog" aria-hidden="true">{pairs.map((q, k) => <i key={k} className={cur[key(cls, q.pair[0], q.pair[1])] ? (k === idx ? 'now done' : 'done') : k === idx ? 'now' : ''} />)}</div>
      <h2>{t.question(cls)}</h2>
      <PairScreen key={`${cls}-${idx}-${round}`} t={t} spec={p} stored={stored} onPick={(f, n) => save(f, n)} />
      {round === 1 && directionLoops(allPairs.flatMap((q) => { const r = cur[key(cls, q.pair[0], q.pair[1])]; return r ? [r as Answer] : [] }), p.pair).filter((l) => noted[idx]?.includes(l.triad)).map((l) => <p key={l.triad} className="ahp-note" role="status">{t.directionNote(t.dims[l.order[0]].name, t.dims[l.order[1]].name, t.dims[l.order[2]].name)}</p>)}
      {fail && <p role="alert">{t.saveError} <button className="btn quiet" onClick={() => { setFail(false); void flush().then((ok) => !ok && setFail(true)) }}>{t.retry}</button></p>}
      <div className="ahp-actions">
        <button className="btn" disabled={idx === 0 || busy} onClick={() => setIdx(idx - 1)}>{t.back}</button>
        <button className="btn primary" disabled={!stored || busy} onClick={next}>{idx === pairs.length - 1 ? t.finishBlock : t.next}</button>
      </div>
      <aside className="ahp-defs"><h3>{t.definitionsTitle}</h3>
        <dl>{DIMS.map((d) => <div key={d}><dt>{t.dims[d].name}</dt><dd>{t.dims[d].def}</dd></div>)}</dl>
      </aside>
    </section>
  )
}

/** One row as in Saaty's own layout: left dimension, 9..2, 1, 2..9, right dimension. One tap saves the answer (the number is the strength, the side is the winner). */
function PairScreen({ t, spec, stored, onPick, compact }: { t: Text; spec: PairSpec; stored: AhpAnswerRow | undefined; onPick: (f: 'i' | 'j' | 'equal', n: number) => void; compact?: boolean }) {
  const left = spec.left
  const right: Dim = spec.pair[0] === left ? spec.pair[1] : spec.pair[0]
  const initial = !stored ? null : stored.favours === 'equal' ? { side: 'eq' as const, n: 1 } : { side: ((stored.favours === 'i' ? stored.pair_i : stored.pair_j) === left ? 'left' : 'right') as 'left' | 'right', n: stored.intensity }
  const [pick, setPick] = useState<{ side: 'left' | 'right' | 'eq'; n: number } | null>(initial)
  const name = (d: Dim) => t.dims[d].name
  const fav = (s: 'left' | 'right') => ((s === 'left' ? left : right) === spec.pair[0] ? 'i' : 'j') as 'i' | 'j'
  const choose = (side: 'left' | 'right' | 'eq', n: number) => { setPick({ side, n }); onPick(side === 'eq' ? 'equal' : fav(side), n) }
  const dot = (side: 'left' | 'right' | 'eq', n: number) => {
    const on = pick?.side === side && pick.n === n
    return <button key={`${side}${n}`} role="radio" aria-checked={on} aria-label={`${n}: ${t.scale[n]}`} className={`ahp-dot${on ? ' on' : ''}${n === 1 ? ' mid' : ''}`} onClick={() => choose(side, n)}>{n}</button>
  }
  // the winner's tile grows with the chosen strength (9 = about 4 to 1), so the balance tips as the expert taps
  const grow = (side: 'left' | 'right') => (pick && pick.side === side ? 1 + (pick.n - 1) * 0.4 : 1)
  const L = [9, 8, 7, 6, 5, 4, 3, 2]
  const R = [2, 3, 4, 5, 6, 7, 8, 9]
  const summary = !pick ? t.tapAnswer : pick.side === 'eq' ? t.echoEqual(name(left), name(right)) : pick.side === 'left' ? t.echo(name(left), name(right), pick.n) : t.echo(name(right), name(left), pick.n)
  return (
    <div className="ahp-pair">
      <div className="ahp-tiles">
        <div className={`ahp-name${pick?.side === 'left' ? ' win' : pick?.side === 'right' ? ' lose' : ''}`} style={{ flexGrow: grow('left') }}>{name(left)}</div>
        <div className={`ahp-name${pick?.side === 'right' ? ' win' : pick?.side === 'left' ? ' lose' : ''}`} style={{ flexGrow: grow('right') }}>{name(right)}</div>
      </div>
      <div className="ahp-row">
        <div className="ahp-scale" role="radiogroup" aria-label={t.howMuch}>
          <div className="ahp-grp"><span className="ahp-lab">← {t.moreImportant(name(left))}</span><div className="ahp-dots">{L.map((n) => dot('left', n))}</div></div>
          <div className="ahp-grp ahp-eq"><span className="ahp-lab"><strong>{t.equal}</strong></span><div className="ahp-dots">{dot('eq', 1)}</div></div>
          <div className="ahp-grp"><span className="ahp-lab">{t.moreImportant(name(right))} →</span><div className="ahp-dots">{R.map((n) => dot('right', n))}</div></div>
        </div>
      </div>
      <p className={`ahp-pick${pick ? ' set' : ''}`} aria-live="polite">{summary}</p>
      {!compact && <div className="ahp-legend">
        <strong>{t.scaleTitle}</strong>
        <ul>{[1, 3, 5, 7, 9].map((n) => <li key={n}><span className="ahp-dot">{n}</span> {t.scale[n]}</li>)}</ul>
        <span className="ahp-soft">{t.scaleBetween}</span>
      </div>}
    </div>
  )
}

/** The strength written out for the judgement of a over b (v is the matrix entry: above 1 favours a, below 1 favours b). */
function judgement(t: Text, a: Dim, b: Dim, v: number): string {
  const n = Math.min(9, Math.max(1, Math.round(v >= 1 ? v : 1 / v)))
  const name = (d: Dim) => t.dims[d].name
  if (n === 1) return t.judgeEqual(name(a), name(b))
  return v >= 1 ? t.judgeMore(name(a), name(b), n) : t.judgeMore(name(b), name(a), n)
}

/** One answer of the review page. A flagged answer is highlighted and says why: the chain in which it is the odd one out, and what the other answers suggest. */
function ReviewCard({ t, spec, A, flagged, before, after, onPick }: {
  t: Text; spec: PairSpec; A: number[][]; flagged: boolean; before: AhpAnswerRow | undefined; after: AhpAnswerRow | undefined; onPick: (f: 'i' | 'j' | 'equal', n: number) => void
}) {
  const [i, j] = spec.pair
  const [tick, setTick] = useState(0) // remounts the row so it shows the kept answer again
  const why = useMemo(() => (flagged ? explain(A, i, j) : null), [flagged, A, i, j])
  const suggest = useMemo(() => (flagged ? suggestion(A, i, j) : 1), [flagged, A, i, j])
  const changed = !!after && !!before && (after.favours !== before.favours || after.intensity !== before.intensity)
  const name = (d: Dim) => t.dims[d].name
  return (
    <article className={`ahp-conflict${flagged ? ' flagged' : ''}${after ? ' done' : ''}`}>
      <h3>{name(i)} · {name(j)}</h3>
      {why?.kind === 'beyond' && <p>{t.beyondScale(name(why.x), name(why.y), name(why.z), why.a, why.b)}</p>}
      {why?.kind === 'route' && <>
        <p className="ahp-soft">{t.conflictIntro}</p>
        <ul>
          <li>{judgement(t, why.i, why.k, why.ik)}</li>
          <li>{judgement(t, why.k, why.j, why.kj)}</li>
          <li><strong>{t.thisAnswer}</strong> {judgement(t, why.i, why.j, why.ij)}</li>
        </ul>
      </>}
      {why?.kind === 'weak' && <p>{t.weakIntro}</p>}
      {why && <p>{t.suggestLine(judgement(t, i, j, suggest))}</p>}
      <PairScreen key={tick} t={t} spec={spec} stored={after ?? before} onPick={onPick} compact />
      {flagged && <div className="ahp-actions">
        <button className="btn" onClick={() => { if (before) { onPick(before.favours, before.intensity); setTick(tick + 1) } }}>{t.keepAsIs}</button>
        {after && <span className="ahp-badge">{changed ? t.changed : t.kept}</span>}
      </div>}
    </article>
  )
}
