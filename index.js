import { createRequire } from 'node:module'
import { join } from 'node:path'

const PACKAGE = 'dsh-job-manager'
const PROTOCOL = '@deepseek-ai/dsh-typert-protocol'
const TITLE_KEYS = new Set(['title'])
const CHILD_KEYS = new Set(['title', 'subagent'])
const FLUSH_MS = 100
const RECENT_LIMIT = 10

const watchDescriptor = {
  id: `${PACKAGE}#jobManager/watch`,
  service: 'jobManager',
  namespace: 'jobManager',
  method: 'watch',
  mode: 'stream',
  invocation: { kind: 'direct' },
  parameters: [],
  cancellation: { parameter: 'signal' },
  result: { mode: 'src-json' },
}

export const inject = ['typert', 'jobs', 'agents', 'sessions', 'sessionProjections']

export function apply(ctx) {
  // Linked bundles are outside Desktop's app.asar. Resolve the same protocol
  // instance as the Host, instead of bundling a second copy of Cordis.
  const installDir = process.env.DSH_INSTALL_DIR
  const manifest = ctx.get('pluginPackages')?.packageOf(PROTOCOL, ctx.baseUrl)?.manifestPath
    ?? (installDir ? join(installDir, 'package.json') : import.meta.url)
  const { RemoteError, TypertRemoteService } = createRequire(manifest)(PROTOCOL)
  const lifetime = new AbortController()

  class JobManager extends TypertRemoteService {
    constructor() {
      super(ctx, 'jobManager')
    }

    watch(signal) {
      // Gateway access grants can delegate individual resources to non-owners.
      // The all-jobs roster must always require the carrier's owner principal.
      if (this.ctx.invocation?.peer.principal.kind !== 'owner') {
        throw new RemoteError('jobManager/owner-required', 'Only the Host owner can watch all jobs.', {})
      }
      return observeJobs(ctx, AbortSignal.any([signal, lifetime.signal]))
    }
  }

  new JobManager()
  ctx.typert.register({
    package: PACKAGE,
    face: 'host',
    schemas: [],
    invocations: [watchDescriptor],
    model: { services: [], events: [], objects: [] },
  })
  ctx.effect(() => () => lifetime.abort(), 'job-manager: close observers')
}

function isActive(job) {
  return job.status === 'running' || job.status === 'stopping'
}

function hasRetainedOutput(job) {
  return job.output?.total > job.output?.earliest
}

function rememberRecent(recent, job) {
  const finishedAt = Number.isFinite(job.finishedAt) ? job.finishedAt : null
  const firstOlder = recent.findIndex(entry => (entry.finishedAt ?? -Infinity) <= (finishedAt ?? -Infinity))
  const position = firstOlder === -1 ? recent.length : firstOlder
  if (position >= RECENT_LIMIT) return false
  if (recent.length === RECENT_LIMIT) recent.pop()
  recent.splice(position, 0, { job, finishedAt, outputAvailable: hasRetainedOutput(job) })
  return true
}

function seedJobs(jobs, agents, active, recent) {
  const add = job => {
    if (isActive(job)) active.set(job.id, job)
    else rememberRecent(recent, job)
  }
  jobs.list().forEach(add)
  for (const agent of agents.list()) {
    // Each owner listing also includes the unowned jobs already scanned above.
    for (const job of jobs.list(agent.id)) {
      if (job.owner === agent.id) add(job)
    }
  }
}

function describeSession(id, sessions, projections) {
  const session = sessions.get(id)
  if (!session) return undefined

  const { origin, parentSession } = session.header
  const isChild = origin === 'subagent'
  const { title, subagent } = projections.snapshot(session, isChild ? CHILD_KEYS : TITLE_KEYS).values
  if (!isChild) return { id, title: title ?? null, address: id }

  // A fork can carry a descriptor from its ancestor's inherited log prefix.
  const identity = subagent && session.isOwnSeq(subagent.seq) ? subagent : null
  const address = parentSession ? {
    kind: 'subagent',
    parentSessionId: parentSession,
    childSessionId: id,
    mode: identity?.mode ?? 'unknown',
  } : null
  return { id, title: title ?? identity?.label ?? null, address }
}

function groupSession(owner, readSession, findRoot) {
  if (owner === null || typeof owner.address === 'string') return owner
  const rootId = findRoot(owner.id)
  if (rootId !== undefined) return readSession(rootId)

  const seen = new Set([owner.id])
  let current = owner
  while (current.address?.kind === 'subagent') {
    const parentId = current.address.parentSessionId
    if (seen.has(parentId)) return owner
    seen.add(parentId)
    current = readSession(parentId)
  }
  return current
}

function snapshotRows(active, recent, jobs, readSession, findRoot, pruneSessions) {
  const seen = new Map()
  const read = id => {
    if (!seen.has(id)) seen.set(id, readSession(id))
    return seen.get(id)
  }
  const toRow = job => {
    const owner = job.owner === undefined ? null : read(job.owner)
    const group = groupSession(owner, read, findRoot)
    const { id, kind, label, status, startedAt, progress } = job
    return {
      id, kind, label, owner, status, startedAt,
      ...(group !== owner ? { groupOwner: group } : {}),
      ...(progress === undefined ? {} : { progress }),
    }
  }
  const snapshot = {
    rows: Array.from(active.values(), toRow),
    recent: recent.map(entry => {
      const { job, finishedAt } = entry
      if (entry.outputAvailable) {
        // A model read can trim the settled ring without a registry event.
        try {
          entry.outputAvailable = hasRetainedOutput(jobs.get(job.id, job.owner))
        } catch (error) {
          if (error?.code !== 'JOB_NOT_FOUND') throw error
          entry.outputAvailable = false
        }
      }
      return {
        ...toRow(job),
        finishedAt,
        ...(job.detail === undefined ? {} : { detail: job.detail }),
        outputAvailable: entry.outputAvailable,
      }
    }),
  }
  pruneSessions(seen)
  return snapshot
}

async function* observeJobs(ctx, signal) {
  if (signal.aborted) return
  const { jobs, agents, sessions, sessionProjections } = ctx
  const subagents = ctx.get('subagents')
  const active = new Map()
  const recent = []
  const owners = new Map()
  const roots = new Map()
  const findRoot = id => {
    if (roots.has(id)) return roots.get(id)
    const agent = subagents && agents.get(id)
    if (!agent) return undefined
    try {
      // The runtime knows the root even if an intermediate creator is cold.
      const rootId = subagents.rootOf(agent).id
      roots.set(id, rootId)
      return rootId
    } catch (error) {
      if (error?.code !== 'UNAUTHORIZED' && error?.code !== 'CONTINUATION_UNAVAILABLE') throw error
      return undefined
    }
  }
  const readSession = id => {
    const session = describeSession(id, sessions, sessionProjections) ?? owners.get(id)
      ?? { id, title: null, address: null }
    owners.set(id, session)
    return session
  }
  const pruneSessions = seen => {
    for (const id of owners.keys()) {
      if (seen.has(id)) continue
      owners.delete(id)
      roots.delete(id)
    }
  }
  const disposers = []
  let timer
  let wake
  let ready = true

  // One dirty bit and one timer bound pending work even if a reader is slow.
  const schedule = () => {
    if (ready || timer !== undefined || signal.aborted) return
    timer = setTimeout(() => {
      timer = undefined
      ready = true
      wake?.()
    }, FLUSH_MS)
  }
  const close = () => {
    clearTimeout(timer)
    for (const dispose of disposers.splice(0)) void dispose()
    wake?.()
  }
  signal.addEventListener('abort', close, { once: true })

  try {
    disposers.push(jobs.events.subscribe({ owners: 'all' }, event => {
      if (event.type === 'output') return
      const { job } = event
      if (event.type === 'removed') {
        const removedActive = active.delete(job.id)
        const entry = recent.find(entry => entry.job.id === job.id)
        const hadOutput = entry?.outputAvailable
        if (entry) entry.outputAvailable = false
        if (removedActive || hadOutput) schedule()
        return
      }
      // A short-lived child can leave the session store before the next frame.
      if (job.owner !== undefined && (event.type === 'registered' || event.type === 'settled')
        && !roots.has(job.owner)) {
        groupSession(readSession(job.owner), readSession, findRoot)
      }
      if (event.type === 'settled') {
        // Record settlement before the frame flush, even if removal follows immediately.
        const removedActive = active.delete(job.id)
        const addedRecent = rememberRecent(recent, job)
        if (removedActive || addedRecent) schedule()
        return
      }
      if (isActive(job)) {
        active.set(job.id, job)
        schedule()
      }
    }))
    disposers.push(sessionProjections.onChanged((session, key) => {
      if (CHILD_KEYS.has(key) && owners.has(session.id)) schedule()
    }))
    seedJobs(jobs, agents, active, recent)

    while (!signal.aborted) {
      if (!ready) {
        await new Promise(resolve => { wake = resolve })
        wake = undefined
      }
      if (signal.aborted) break
      ready = false
      yield snapshotRows(active, recent, jobs, readSession, findRoot, pruneSessions)
    }
  } finally {
    signal.removeEventListener('abort', close)
    close()
  }
}
