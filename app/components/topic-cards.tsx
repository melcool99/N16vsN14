interface TopicCardsProps {
  useCases: { when: string; pick: string }[]
  gotchas: { trap: string; fix: string }[]
}

export function TopicCards({ useCases, gotchas }: TopicCardsProps) {
  return (
    <section className="cards-two-col">
      <div className="visual-panel">
        <div className="panel-head">
          <span className="panel-eyebrow">When to use</span>
          <span className="panel-caption">Decision rules</span>
        </div>
        <div className="decision-list">
          {useCases.map((item) => (
            <div key={item.when} className="decision-row">
              <span className="decision-when">{item.when}</span>
              <span className="decision-pick">{item.pick}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="visual-panel">
        <div className="panel-head">
          <span className="panel-eyebrow panel-eyebrow-danger">Gotchas</span>
          <span className="panel-caption">Trap and fix</span>
        </div>
        <div className="gotcha-list">
          {gotchas.map((item) => (
            <div key={item.trap} className="gotcha-tile">
              <div className="gotcha-trap">
                <span className="tag-trap">Trap</span>
                <span>{item.trap}</span>
              </div>
              <div className="gotcha-fix">
                <span className="tag-fix">Fix</span>
                <span>{item.fix}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
