import { createRequire } from 'node:module'
import { join } from 'node:path'

const PACKAGE = 'dsh-job-manager'
const PROTOCOL = '@deepseek-ai/dsh-typert-protocol'
const TITLE_KEYS = new Set(['title'])
const CHILD_KEYS = new Set(['title', 'subagent'])
const FLUSH_MS = 100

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

function seedJobs(jobs, agents, active) {
  const add = job => {
    if (isActive(job)) active.set(job.id, job)
  }
  jobs.list().forEach(add)
  for (const agent of agents.list()) jobs.list(agent.id).forEach(add)
}

function describeOwner(id, sessions, projections) {
  const session = sessions.get(id)
  if (!session) return { id, title: null, address: null }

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

function snapshotRows(active, owners, sessions, projections) {
  owners.clear()
  const rows = []
  for (const job of active.values()) {
    let owner = null
    if (job.owner !== undefined) {
      owner = owners.get(job.owner)
      if (!owner) {
        owner = describeOwner(job.owner, sessions, projections)
        owners.set(job.owner, owner)
      }
    }
    const { id, kind, label, status, startedAt, progress } = job
    rows.push({ id, kind, label, owner, status, startedAt, ...(progress === undefined ? {} : { progress }) })
  }
  return { rows }
}

async function* observeJobs(ctx, signal) {
  if (signal.aborted) return
  const { jobs, agents, sessions, sessionProjections } = ctx
  const active = new Map()
  const owners = new Map()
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
      if (event.type === 'removed' || !isActive(job)) {
        if (active.delete(job.id)) schedule()
        return
      }
      active.set(job.id, job)
      schedule()
    }))
    disposers.push(sessionProjections.onChanged((session, key) => {
      if (CHILD_KEYS.has(key) && owners.has(session.id)) schedule()
    }))
    seedJobs(jobs, agents, active)

    while (!signal.aborted) {
      if (!ready) {
        await new Promise(resolve => { wake = resolve })
        wake = undefined
      }
      if (signal.aborted) break
      ready = false
      yield snapshotRows(active, owners, sessions, sessionProjections)
    }
  } finally {
    signal.removeEventListener('abort', close)
    close()
  }
}
