import React from 'react'
import ReactDOM from 'react-dom/client'
import { current } from './server' // first: it takes the place of the network before the app loads
import App from '../App'
import '../index.css'

const CASES = [
  ['normal', 'Normal day'],
  ['long', 'Long names, big figures'],
  ['first', 'First start, empty'],
  ['load', 'First load fails'],
  ['save', 'Nothing can be saved'],
  ['down', 'Numbers not answering'],
  ['signin', 'Signed out'],
]
const first = new URLSearchParams(location.search).get('first') === 'spent' ? 'spent' : undefined

const go = (patch) => {
  const q = new URLSearchParams(location.search)
  Object.entries(patch).forEach(([k, v]) => (v ? q.set(k, v) : q.delete(k)))
  location.search = q.toString()
}

// The real app above, sample data; the bar below picks the case.
function Preview() {
  return (
    <>
      <div className="preview-stage"><App first={first} /></div>
      <div className="preview-bar">
        <span>Preview, sample data</span>
        <select aria-label="Case" value={current} onChange={(e) => go({ case: e.target.value === 'normal' ? '' : e.target.value })}>
          {CASES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <select aria-label="First figure" value={first || 'fixed'} onChange={(e) => go({ first: e.target.value === 'spent' ? 'spent' : '' })}>
          <option value="fixed">Fixed first</option>
          <option value="spent">Real spend first</option>
        </select>
      </div>
    </>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Preview />
  </React.StrictMode>
)
