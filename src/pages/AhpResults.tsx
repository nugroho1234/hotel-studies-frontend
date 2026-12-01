import { useEffect, useState } from 'react'
import { ahpLeadOverview, type AhpLeadExpert } from '../ahp/api'
import { CR_LIMIT, DIMS, matrixFromAnswers, priorities, type Answer } from '../ahp/math'

const NAME: Record<string, string> = { TAN: 'Tangibles', REL: 'Reliability', RES: 'Responsiveness', ASR: 'Assurance', EMP: 'Empathy' }
const fmt = (x: number, d = 3) => x.toFixed(d)
/** A matrix entry: the reciprocal of a whole number is shown as a fraction (1/3), others as a number. */
const cell = (x: number) => (x >= 1 ? String(Math.round(x * 1000) / 1000) : `1/${Math.round(1 / x)}`)

function Block({ cls, answers, status }: { cls: number; answers: AhpLeadExpert['answers']; status?: AhpLeadExpert['status'][number] }) {
  const mine = answers.filter((a) => a.star_class === cls)
  if (mine.length < 10) return <section className="ahp-res"><h4>{cls}-star hotels</h4><p className="ahp-soft">{mine.length} of 10 comparisons answered.</p></section>
  const A = matrixFromAnswers(mine as Answer[])
  const { weights, lambdaMax, ci, cr } = priorities(A)
  const ok = cr <= CR_LIMIT
  return (
    <section className="ahp-res">
      <h4>{cls}-star hotels</h4>
      <table className="ahp-matrix">
        <thead><tr><th></th>{DIMS.map((d) => <th key={d}>{d}</th>)}<th>Priority weight</th></tr></thead>
        <tbody>{DIMS.map((d, i) => <tr key={d}><th>{d} <span className="ahp-soft">{NAME[d]}</span></th>{A[i].map((x, j) => <td key={j} className={i === j ? 'diag' : ''}>{cell(x)}</td>)}<td><strong>{fmt(weights[i])}</strong></td></tr>)}</tbody>
        <tfoot><tr><th>Sum</th>{DIMS.map((d) => <td key={d}></td>)}<td>{fmt(weights.reduce((s, x) => s + x, 0))}</td></tr></tfoot>
      </table>
      <p>λmax = {fmt(lambdaMax)} · CI = (λmax − 5) / 4 = {fmt(ci)} · CR = CI / 1.12 = <strong className={ok ? 'ahp-ok' : 'ahp-bad'}>{fmt(cr)}</strong> {ok ? '(consistent, at most 0.10)' : '(above 0.10)'}</p>
      {status && <p className="ahp-soft">Finished block: first CR {fmt(status.cr_first)}{status.revised ? `, revised once, final CR ${status.cr_final === null ? '–' : fmt(status.cr_final)}` : ''}.</p>}
    </section>
  )
}

/** Lead only: each expert's comparison matrix, priority weights (principal eigenvector, sum 1), λmax, CI and CR per star class. Experts never see these numbers. */
export default function AhpResults() {
  const [rows, setRows] = useState<AhpLeadExpert[] | null>(null)
  const [tests, setTests] = useState(false)
  const [err, setErr] = useState('')
  useEffect(() => { ahpLeadOverview().then(setRows, (e) => setErr(/lead/.test(String(e?.message)) ? 'Only the lead researcher can see this page.' : 'Could not load the AHP answers. Reload the page to try again.')) }, [])
  if (err) return <p role="alert">{err}</p>
  if (!rows) return <p>Loading…</p>
  const shown = rows.filter((r) => tests || !r.is_test)
  return (
    <div className="ahp-results">
      <h2>AHP results by expert</h2>
      <p className="ahp-soft">One matrix per expert and star class (Saaty 1–9). Priority weights are the principal eigenvector normalised to sum 1; CR uses random index 1.12 for five dimensions. Experts are shown by serial number only.</p>
      <label className="ahp-opt"><input type="checkbox" checked={tests} onChange={(e) => setTests(e.target.checked)} /> Show test invitations</label>
      {!shown.length && <p>No expert has started yet.</p>}
      {shown.map((r) => (
        <article key={r.serial} className="ahp-expert">
          <h3>Expert {r.serial}{r.is_test ? ' (test)' : ''} <span className="ahp-soft">{r.role ?? 'profile not saved'}{r.years !== null ? `, ${r.years} years` : ''}</span></h3>
          {[3, 4, 5].map((c) => <Block key={c} cls={c} answers={r.answers} status={r.status.find((s) => s.star_class === c)} />)}
        </article>
      ))}
    </div>
  )
}
