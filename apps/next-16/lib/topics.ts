import rawManifest from '../../../topics.json'

export interface VersionInfo {
  label: string
  next: string
  react: string
  nodeMin: string
  port: number
  appDir: string
}

export interface Topic {
  id: string
  title: string
  category: string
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

export const manifest: TopicsManifest = rawManifest
export const topics: Topic[] = manifest.topics
export const versions = manifest.versions
