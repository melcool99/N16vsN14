interface FlowCompareProps {
  flow14: string[]
  flow16: string[]
  note: string
}

function FlowTrack({
  version,
  variant,
  steps,
}: {
  version: string
  variant: 'v14' | 'v16'
  steps: string[]
}) {
  return (
    <div className={`flow-track flow-track-${variant}`}>
      <div className="flow-track-label">
        <span className={`ver-pill ver-pill-${variant}`}>{version}</span>
      </div>
      <div className="flow-nodes">
        {steps.map((step, index) => (
          <div key={step} className="flow-step-wrap">
            <div className={`flow-node flow-node-${variant}`}>
              <span className="flow-step-index">{index + 1}</span>
              <span className="flow-step-text">{step}</span>
            </div>
            {index < steps.length - 1 ? (
              <svg
                className={`flow-arrow flow-arrow-${variant}`}
                width="24"
                height="16"
                viewBox="0 0 24 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 8H20M20 8L14 3M20 8L14 13"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  )
}

export function FlowCompare({ flow14, flow16, note }: FlowCompareProps) {
  return (
    <section className="visual-panel">
      <div className="panel-head">
        <span className="panel-eyebrow">Mental model</span>
        <span className="panel-caption">{note}</span>
      </div>
      <div className="flow-stack">
        <FlowTrack version="14.2.35" variant="v14" steps={flow14} />
        <FlowTrack version="16.5.0" variant="v16" steps={flow16} />
      </div>
    </section>
  )
}
