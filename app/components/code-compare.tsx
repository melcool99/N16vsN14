'use client'

import { useState } from 'react'

interface CodeCompareProps {
  file14: string
  code14: string
  file16: string
  code16: string
}

export function CodeCompare({ file14, code14, file16, code16 }: CodeCompareProps) {
  const [mode, setMode] = useState<'split' | 'diff'>('split')

  const lines14 = code14.trimEnd().split('\n')
  const lines16 = code16.trimEnd().split('\n')
  const set14 = new Set(lines14)
  const set16 = new Set(lines16)

  return (
    <section className="visual-panel">
      <div className="panel-head">
        <span className="panel-eyebrow">Code comparison</span>
        <div className="seg-control" role="tablist" aria-label="Code comparison mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'split'}
            className={`seg-btn ${mode === 'split' ? 'seg-btn-active' : ''}`}
            onClick={() => setMode('split')}
          >
            Side by side
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'diff'}
            className={`seg-btn ${mode === 'diff' ? 'seg-btn-active' : ''}`}
            onClick={() => setMode('diff')}
          >
            Stacked diff
          </button>
        </div>
      </div>

      {mode === 'split' ? (
        <div className="code-split">
          <div className="code-pane code-pane-v14">
            <div className="code-pane-head">
              <span className="ver-pill ver-pill-v14">14.2.35</span>
              <span className="code-filename">{file14}</span>
            </div>
            <pre className="code-pre">
              {lines14.map((line, idx) => (
                <div
                  key={`${idx}-${line}`}
                  className={`code-line ${!set16.has(line) && line.trim() !== '' ? 'code-line-removed' : ''}`}
                >
                  <span className="code-ln">{idx + 1}</span>
                  <span>{line || ' '}</span>
                </div>
              ))}
            </pre>
          </div>

          <div className="code-pane code-pane-v16">
            <div className="code-pane-head">
              <span className="ver-pill ver-pill-v16">16.5.0</span>
              <span className="code-filename">{file16}</span>
            </div>
            <pre className="code-pre">
              {lines16.map((line, idx) => (
                <div
                  key={`${idx}-${line}`}
                  className={`code-line ${!set14.has(line) && line.trim() !== '' ? 'code-line-added' : ''}`}
                >
                  <span className="code-ln">{idx + 1}</span>
                  <span>{line || ' '}</span>
                </div>
              ))}
            </pre>
          </div>
        </div>
      ) : (
        <div className="code-pane">
          <div className="code-pane-head">
            <span className="ver-pill ver-pill-v14">- 14.2.35</span>
            <span className="ver-pill ver-pill-v16">+ 16.5.0</span>
            <span className="code-filename">{file16}</span>
          </div>
          <pre className="code-pre">
            {lines14.map((line, idx) => (
              <div key={`old-${idx}`} className="code-line code-line-removed">
                <span className="code-ln">-</span>
                <span>{line || ' '}</span>
              </div>
            ))}
            {lines16.map((line, idx) => (
              <div key={`new-${idx}`} className="code-line code-line-added">
                <span className="code-ln">+</span>
                <span>{line || ' '}</span>
              </div>
            ))}
          </pre>
        </div>
      )}
    </section>
  )
}
