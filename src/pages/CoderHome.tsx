import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { SETS, openSets } from '../split/api'
import { labelOpen } from '../label/api'

export default function CoderHome() {
  const [open, setOpen] = useState<Record<string, boolean> | null>(null)
  const [lab, setLab] = useState<Record<string, boolean>>({})
  const [err, setErr] = useState('')
  useEffect(() => {
    openSets().then(setOpen, () => setErr('Could not load the review sets. Reload the page to try again.'))
    labelOpen().then(setLab, () => {}) // failure leaves Label greyed
  }, [])
  if (err) return <p role="alert" className="error">{err}</p>
  if (!open) return <p>Loading…</p>
  return (
    <section className="page">
      <h1>Splitting</h1>
      <p>
        Split each review into phrases by highlighting them. Read the <a href="/codebook" target="_blank" rel="noopener noreferrer">splitting rules</a> first.
      </p>
      <ul className="sets">
        {SETS.map((s) => (
          <li key={s.name}>
            <div>
              <strong>{s.label}</strong>
              <span>{s.hint}</span>
            </div>
            {open[s.name] ? <span className="row"><Link className="btn" to={`/split/${s.name}`}>Split</Link>{s.name === 'training' ? <Link className="btn" to="/practice">Practise labelling</Link> : lab[s.name] ? <Link className="btn" to={`/label/${s.name}`}>Label</Link> : <button className="btn" disabled title="Opens after the lead has adjudicated the splits">Label</button>}</span> : <span className="locked">Not open yet</span>}
          </li>
        ))}
      </ul>
    </section>
  )
}
