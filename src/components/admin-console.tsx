'use client'

import { useState } from 'react'

export const AdminConsole = () => {
  const [token, setToken] = useState('')
  const [snapshotId, setSnapshotId] = useState('')
  const [entityId, setEntityId] = useState('')
  const [entityType, setEntityType] = useState<'substance' | 'product'>('substance')
  const [status, setStatus] = useState<'draft' | 'published' | 'rejected'>('published')
  const [result, setResult] = useState('Nie wykonano operacji.')

  const call = async (path: string, method = 'POST', body?: object) => {
    setResult('Trwa…')
    const response = await fetch(path, {
      method,
      headers: {
        authorization: `Bearer ${token}`,
        'content-type': 'application/json'
      },
      ...(body ? { body: JSON.stringify(body) } : {})
    })
    const text = await response.text()
    setResult(`${response.status}: ${text}`)
    if (path.endsWith('/review') && method === 'POST' && response.ok) {
      const data = JSON.parse(text) as { id: string }
      setSnapshotId(data.id)
    }
  }

  return (
    <div className="admin-box">
      <label>
        <span className="micro">Token administratora (pozostaje tylko w pamięci tej karty)</span>
        <input
          autoComplete="off"
          className="field"
          onChange={(event) => setToken(event.target.value)}
          type="password"
          value={token}
        />
      </label>
      <div className="filters">
        <label>
          <span className="micro">ID roboczego snapshotu</span>
          <input className="field" onChange={(event) => setSnapshotId(event.target.value)} value={snapshotId} />
        </label>
        <label>
          <span className="micro">Typ rekordu</span>
          <select className="field" onChange={(event) => setEntityType(event.target.value as 'substance' | 'product')} value={entityType}>
            <option value="substance">Substancja</option>
            <option value="product">Produkt</option>
          </select>
        </label>
        <label>
          <span className="micro">Status</span>
          <select className="field" onChange={(event) => setStatus(event.target.value as typeof status)} value={status}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="rejected">Rejected</option>
          </select>
        </label>
      </div>
      <label>
        <span className="micro">ID substancji lub produktu do przeglądu</span>
        <input className="field" onChange={(event) => setEntityId(event.target.value)} placeholder="np. sub_magnesium" value={entityId} />
      </label>
      <div className="actions" style={{ marginTop: 18 }}>
        <button className="button acid" onClick={() => void call('/api/admin/review')} type="button">
          Utwórz draft
        </button>
        <button className="button ghost" onClick={() => void call('/api/admin/review', 'PATCH', { snapshotId, entityType, entityId, status })} type="button">
          Zapisz status
        </button>
        <button className="button ghost" onClick={() => void call('/api/admin/publish', 'POST', { snapshotId })} type="button">
          Publikuj po przeglądzie
        </button>
        <button className="button ghost" onClick={() => void call('/api/admin/project')} type="button">
          Projektuj do Hyperspace
        </button>
      </div>
      <pre className="micro" style={{ marginTop: 20, whiteSpace: 'pre-wrap' }}>{result}</pre>
    </div>
  )
}
