import type { ReactNode } from 'react'
import { categoryLabels, getTopic, type TopicId } from '@/lib/topics'
import { topicVisuals } from '@/lib/topic-visuals'
import { CodeCompare } from './code-compare'
import { FlowCompare } from './flow-compare'
import { TopicCards } from './topic-cards'

interface TopicLabShellProps {
  topicId: TopicId
  children: ReactNode
}

export function TopicLabShell({ topicId, children }: TopicLabShellProps) {
  const topic = getTopic(topicId)
  const visual = topicVisuals[topicId]

  return (
    <div className="lab-stack" data-next-version="16.5.0" data-topic-id={topicId}>
      <header className="lab-header">
        <div className="lab-meta-row">
          <span className={`cat-pill cat-${topic.category}`}>
            {categoryLabels[topic.category]}
          </span>
          <span className="shift-pill">{topic.shift}</span>
          <span className="ver-chip">Added in {topic.introducedIn}</span>
        </div>
        <h1 className="lab-title">{topic.title}</h1>
      </header>

      <FlowCompare
        flow14={visual.flow14}
        flow16={visual.flow16}
        note={visual.flowNote}
      />

      <section className="visual-panel live-panel">
        <div className="panel-head">
          <span className="panel-eyebrow panel-eyebrow-live">Live 16.5.0 playground</span>
          <span className="panel-caption">Click controls to see real runtime output</span>
        </div>
        <div className="live-body">{children}</div>
      </section>

      <CodeCompare
        file14={visual.file14}
        code14={visual.code14}
        file16={visual.file16}
        code16={visual.code16}
      />

      <TopicCards useCases={visual.useCases} gotchas={visual.gotchas} />
    </div>
  )
}
