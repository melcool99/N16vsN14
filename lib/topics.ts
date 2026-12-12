import rawManifest from '../topics.json'

export type TopicId =
  | 'async-request-apis'
  | 'caching-and-use-cache'
  | 'proxy-vs-middleware'
  | 'forms-and-actions'
  | 'after-and-connection'
  | 'auth-interrupts'
  | 'static-shell-and-navigation'
  | 'config-compiler-and-tooling'

export type TopicCategory =
  | 'breaking-change'
  | 'caching'
  | 'routing-and-network'
  | 'server-apis'
  | 'dx-and-tooling'

export interface VersionInfo {
  label: string
  next: string
  react: string
  nodeMin: string
  port?: number
}

export interface Topic {
  id: TopicId
  shortTitle: string
  title: string
  shift: string
  category: TopicCategory
  introducedIn: string
  route: string
  apiRoute?: string
  redirectRoute?: string
  staticSubroute?: string
  next14Summary: string
  next16Summary: string
}

export interface TopicsManifest {
  versions: {
    baseline: VersionInfo
    latest: VersionInfo
  }
  topics: Topic[]
}

export const manifest: TopicsManifest = rawManifest as TopicsManifest
export const topics: Topic[] = manifest.topics
export const versions = manifest.versions

export function getTopic(id: TopicId): Topic {
  const found = topics.find((topic) => topic.id === id)
  if (!found) {
    throw new Error(`Unknown topic id: ${id}`)
  }
  return found
}

export const categoryLabels: Record<TopicCategory, string> = {
  'breaking-change': 'Breaking',
  caching: 'Caching',
  'routing-and-network': 'Routing',
  'server-apis': 'Server APIs',
  'dx-and-tooling': 'Tooling',
}
