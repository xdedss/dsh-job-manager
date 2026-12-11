window.__ModuleLoader__.load({
  id: 'dsh-job-manager',
  factory(require) {
    const { createElement: h, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } = require('react')
    const panelId = 'job-manager'
    const locale = 'dsh-job-manager'
    const en = {
      title: 'Job manager', active: 'Active jobs', lastKnown: 'Last known count', groupBy: 'Group by', session: 'Session',
      ungrouped: 'None', sortBy: 'Sort by', newest: 'Newest first', oldest: 'Oldest first', kind: 'Job kind',
      running: 'Running', stopping: 'Stopping', unowned: 'Unowned', unavailable: 'Session unavailable',
      details: 'Details', hideDetails: 'Hide details', jobId: 'Job ID', sessionId: 'Session ID', startedAt: 'Started',
      output: 'Live output', outputConnecting: 'Connecting to output…', noOutput: 'No output yet.',
      outputGap: 'Earlier output is outside the retained window.', latest: 'Jump to latest',
      outputError: 'Live output is unavailable.', empty: 'No active jobs.', loading: 'Connecting to the job registry…',
      reconnecting: 'Reconnecting. Showing the last received jobs.', failed: 'Could not load live jobs.',
      retry: 'Retry', navigationFailed: 'Could not open this session',
    }
    const zh = {
      title: '后台任务', active: '运行中的任务', lastKnown: '上次收到的任务数', groupBy: '分组', session: '会话',
      ungrouped: '不分组', sortBy: '排序', newest: '最新开始', oldest: '最早开始', kind: '任务类型',
      running: '运行中', stopping: '正在停止', unowned: '无所属会话', unavailable: '会话不可用',
      details: '详情', hideDetails: '收起详情', jobId: '任务 ID', sessionId: '会话 ID', startedAt: '开始时间',
      output: '实时输出', outputConnecting: '正在连接输出…', noOutput: '暂无输出。',
      outputGap: '较早的输出已超出保留范围。', latest: '跳到最新输出',
      outputError: '无法查看实时输出。', empty: '暂无运行中的任务。', loading: '正在连接任务注册表…',
      reconnecting: '正在重新连接，当前显示上次收到的任务。', failed: '无法加载运行中的任务。',
      retry: '重试', navigationFailed: '无法打开此会话',
    }

    const css = `
      .dsh-jm { height: 100%; min-height: 0; min-width: 0; overflow: auto;
        background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); }
      .dsh-jm-content { box-sizing: border-box; max-width: 960px; margin: 0 auto;
        padding: 28px clamp(20px, 4vw, 48px) 48px; font-size: 13px; line-height: 1.55; }
      [data-platform='darwin'] .dsh-jm-content { padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px)); }
      .dsh-jm-heading { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 22px; }
      .dsh-jm-heading h1 { margin: 0; font-size: 20px; line-height: 28px; font-weight: 500; }
      .dsh-jm-count { border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; padding: 0 8px;
        color: var(--dsw-alias-label-secondary); font-size: 12px; font-variant-numeric: tabular-nums; }
      .dsh-jm-toolbar { display: flex; flex-wrap: wrap; gap: 10px 20px; margin-bottom: 22px; }
      .dsh-jm-filter { display: inline-flex; align-items: center; gap: 8px; color: var(--dsw-alias-label-secondary); }
      .dsh-jm-filter select, .dsh-jm-button { min-height: 30px; padding: 3px 9px; border-radius: 7px;
        border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base);
        color: var(--dsw-alias-label-primary); font: inherit; }
      .dsh-jm-filter select, .dsh-jm-button, .dsh-jm-link { cursor: pointer; }
      .dsh-jm-button:hover { background: var(--dsw-alias-interactive-bg-hover); }
      .dsh-jm :is(button, select):focus-visible { outline: 2px solid var(--dsw-alias-label-primary); outline-offset: 2px; }
      .dsh-jm-group { margin-block: 0 22px; }
      .dsh-jm-group-title { margin: 0 0 8px; font-size: 13px; font-weight: 600;
        color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
      .dsh-jm-link { display: inline; max-width: 100%; padding: 0; border: 0; border-radius: 2px;
        background: transparent; color: inherit; font: inherit; text-align: start;
        overflow-wrap: anywhere; text-decoration: underline; text-underline-offset: 3px; }
      .dsh-jm-list { display: flex; flex-direction: column; gap: 2px; list-style: none; margin: 0; padding: 0; }
      .dsh-jm-row-main { display: flex; flex-wrap: wrap; align-items: center; gap: 0 12px; }
      .dsh-jm-disclosure { display: flex; flex: 1 1 240px; min-width: 0; align-items: center; gap: 12px;
        padding: 8px; border: 0; border-radius: 12px; background: transparent; color: inherit;
        text-align: start; font: inherit; cursor: pointer; }
      .dsh-jm-disclosure:is(:hover, [aria-expanded='true']) { background: var(--dsw-alias-interactive-bg-hover); }
      .dsh-jm-description { flex: 1; min-width: 0; }
      .dsh-jm-action, .dsh-jm-row-session { padding-inline-end: 6px;
        color: var(--dsw-alias-label-secondary); font-size: 12px; }
      .dsh-jm-row-session { max-width: 100%; padding: 4px 8px; }
      .dsh-jm-label { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2;
        overflow: hidden; overflow-wrap: anywhere; white-space: pre-wrap; font-weight: 500; }
      .dsh-jm-meta { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 9px;
        margin-top: 3px; color: var(--dsw-alias-label-secondary); font-size: 12px; overflow-wrap: anywhere; }
      .dsh-jm-progress { display: block; margin-top: 4px; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
      .dsh-jm-time { font-variant-numeric: tabular-nums; white-space: nowrap; }
      .dsh-jm-status { display: inline-flex; align-items: baseline; gap: 5px; }
      .dsh-jm-dot { display: inline-block; align-self: center; width: 6px; height: 6px; border-radius: 100%;
        background: currentColor; }
      .dsh-jm-dot-stopping { background: transparent; border: 1px solid currentColor; }
      .dsh-jm-details { margin: 0 14px; padding: 12px 0 14px; border-top: 1px solid var(--dsw-alias-border-l1); }
      .dsh-jm-details dl { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 4px 12px; margin: 0 0 12px; }
      .dsh-jm-details dt { color: var(--dsw-alias-label-secondary); }
      .dsh-jm-details dd { margin: 0; overflow-wrap: anywhere; }
      .dsh-jm-details h3 { margin: 12px 0 6px; font-size: 13px; font-weight: 500; }
      .dsh-jm-block { margin: 0; padding: 9px 11px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px;
        font: 12px/1.5 ui-monospace, monospace; white-space: pre-wrap; overflow-wrap: anywhere; }
      .dsh-jm-output { max-height: 250px; overflow: auto; }
      .dsh-jm-note { margin: 8px 0; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
      .dsh-jm-empty { padding: 36px 12px; margin: 0; text-align: center; color: var(--dsw-alias-label-secondary); }
    `

    const emptyRows = []
    const sortRows = {
      newest: (a, b) => b.startedAt - a.startedAt,
      oldest: (a, b) => a.startedAt - b.startedAt,
      kind: (a, b) => a.kind.localeCompare(b.kind) || b.startedAt - a.startedAt,
    }

    function elapsed(startedAt, now) {
      const seconds = Math.max(0, Math.floor((now - startedAt) / 1000))
      const minutes = Math.floor(seconds / 60)
      const tail = `${String(minutes % 60).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
      return minutes < 60 ? tail : `${Math.floor(minutes / 60)}:${tail}`
    }

    function organize(rows, groupBy, sortBy) {
      const compare = sortRows[sortBy]
      const sorted = rows.slice().sort((a, b) => compare(a, b) || a.id.localeCompare(b.id))
      if (groupBy === 'ungrouped') return [{ owner: null, rows: sorted }]
      const groups = new Map()
      for (const job of sorted) {
        const id = job.owner?.id ?? null
        if (!groups.has(id)) groups.set(id, { owner: job.owner, rows: [] })
        groups.get(id).rows.push(job)
      }
      return [...groups.values()]
    }

    function SidebarIcon({ size = 16 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 20 20', fill: 'none', 'aria-hidden': true },
        h('path', { d: 'M3.5 5h13m-13 5h8m-8 5h13', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' }),
        h('circle', { cx: 15.5, cy: 10, r: 1.5, fill: 'currentColor' }))
    }

    function SessionLink({ owner, onOpen, t }) {
      if (owner === null) return t('unowned')
      const label = owner.title || owner.id
      if (owner.address === null) return `${label} · ${t('unavailable')}`
      return h('button', { type: 'button', className: 'dsh-jm-link', title: owner.id, onClick: () => onOpen(owner) }, label)
    }

    function SelectFilter({ label, value, options, onChange, t }) {
      return h('label', { className: 'dsh-jm-filter' }, t(label),
        h('select', { value, onChange: event => onChange(event.target.value) },
          options.map(option => h('option', { key: option, value: option }, t(option)))))
    }

    function Output({ job, jobs, t }) {
      const ownerId = job.owner?.id
      const output = useRef(null)
      const [following, setFollowing] = useState(true)
      useEffect(() => jobs.observe(ownerId, job.id), [jobs, ownerId, job.id])
      const observed = useSyncExternalStore(
        listener => jobs.state.subscribe(listener),
        () => jobs.state.getSnapshot().observed[job.id],
      )
      const text = observed?.text
      useLayoutEffect(() => {
        if (following && output.current) output.current.scrollTop = output.current.scrollHeight
      }, [following, text])
      return h('div', null,
        h('h3', null, t('output')),
        observed?.gapBefore && h('p', { className: 'dsh-jm-note' }, t('outputGap')),
        text && h('pre', { ref: output, className: 'dsh-jm-block dsh-jm-output', tabIndex: 0, 'aria-label': t('output'),
          onScroll: event => {
            const { scrollHeight, scrollTop, clientHeight } = event.currentTarget
            setFollowing(scrollHeight - scrollTop - clientHeight < 8)
          },
        }, text),
        text && !following && h('button', { type: 'button', className: 'dsh-jm-button dsh-jm-note',
          onClick: () => setFollowing(true),
        }, t('latest')),
        observed?.error
          ? h('p', { className: 'dsh-jm-note', role: 'status', title: observed.error }, t('outputError'))
          : !text && h('p', { className: 'dsh-jm-note', role: 'status' }, t(observed === undefined ? 'outputConnecting' : 'noOutput')))
    }

    function JobDetails({ id, job, jobs, t }) {
      const start = new Date(job.startedAt)
      return h('div', { id, className: 'dsh-jm-details' },
        h('dl', null,
          h('dt', null, t('jobId')), h('dd', null, h('code', null, job.id)),
          job.owner && h('dt', null, t('sessionId')), job.owner && h('dd', null, h('code', null, job.owner.id)),
          h('dt', null, t('startedAt')), h('dd', null, h('time', { dateTime: start.toISOString() }, start.toLocaleString()))),
        job.label && h('pre', { className: 'dsh-jm-block' }, job.label),
        h(Output, { job, jobs, t }))
    }

    function JobRow({ job, showSession, now, expanded, onToggle, onOpen, jobs, t }) {
      const detailsId = useId()
      const titleId = `${detailsId}-title`
      const actionId = `${detailsId}-action`
      const statusId = `${detailsId}-status`
      return h('li', { className: 'dsh-jm-row' },
        h('div', { className: 'dsh-jm-row-main' },
          h('button', { type: 'button', className: 'dsh-jm-disclosure', 'aria-expanded': expanded,
            'aria-controls': expanded ? detailsId : undefined, 'aria-labelledby': `${titleId} ${actionId}`,
            'aria-describedby': statusId, onClick: onToggle },
            h('span', { className: 'dsh-jm-description' },
              h('span', { id: titleId, className: 'dsh-jm-label' }, job.label || job.id),
              h('span', { id: statusId, className: 'dsh-jm-meta' },
                h('span', null, job.kind),
                h('span', { className: 'dsh-jm-status' },
                  h('span', { className: `dsh-jm-dot${job.status === 'stopping' ? ' dsh-jm-dot-stopping' : ''}`, 'aria-hidden': true }), t(job.status)),
                h('span', { className: 'dsh-jm-time' }, elapsed(job.startedAt, now))),
              job.progress && h('span', { className: 'dsh-jm-progress' }, job.progress)),
            h('span', { id: actionId, className: 'dsh-jm-action' }, t(expanded ? 'hideDetails' : 'details'))),
          showSession && h('span', { className: 'dsh-jm-row-session' }, h(SessionLink, { owner: job.owner, onOpen, t }))),
        expanded && h(JobDetails, { id: detailsId, job, jobs, t }))
    }

    function JobManager({ usePanelInfo, ...props }) {
      const selected = usePanelInfo(info => info.activePanelId === panelId)
      return selected ? h(ActiveJobManager, props) : null
    }

    function ActiveJobManager({ t, jobs, subscribe, openSession, preferences }) {
      const [rows, setRows] = useState(emptyRows)
      const [phase, setPhase] = useState('loading')
      const [attempt, setAttempt] = useState(0)
      const [navigationError, setNavigationError] = useState(null)
      const [expanded, setExpanded] = useState(null)
      const [groupBy, setGroupBy] = useState(preferences.groupBy)
      const [sortBy, setSortBy] = useState(preferences.sortBy)
      const [now, setNow] = useState(Date.now)
      const heading = useRef(null)
      const list = useRef(null)
      const focusBeforeUpdate = useRef(null)
      const hasJobs = rows.length > 0
      const ticking = phase === 'live' && hasJobs
      const groups = useMemo(() => organize(rows, groupBy, sortBy), [rows, groupBy, sortBy])

      useEffect(() => subscribe(nextRows => {
        const focused = list.current?.ownerDocument.activeElement
        focusBeforeUpdate.current = list.current?.contains(focused) ? focused : null
        setRows(nextRows)
        setExpanded(id => nextRows.some(job => job.id === id) ? id : null)
        setNow(Date.now())
        setPhase('live')
      }, setPhase), [subscribe, attempt])

      useLayoutEffect(() => {
        const previous = focusBeforeUpdate.current
        focusBeforeUpdate.current = null
        if (previous && !previous.isConnected && previous.ownerDocument.activeElement === previous.ownerDocument.body) {
          heading.current?.focus()
        }
      }, [rows])

      useEffect(() => {
        if (!ticking) return
        const timer = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(timer)
      }, [ticking])

      const onOpen = owner => {
        try {
          openSession(owner.address)
          setNavigationError(null)
        } catch {
          setNavigationError(owner.title || owner.id)
        }
      }
      const grouped = groupBy === 'session'
      return h('div', { className: 'dsh-jm' },
        h('style', null, css),
        h('div', { className: 'dsh-jm-content' },
          h('header', { className: 'dsh-jm-heading' }, h('h1', { ref: heading, tabIndex: -1 }, t('title')),
            (phase === 'live' || hasJobs) && h('span', { className: 'dsh-jm-count' },
              `${t(phase === 'live' ? 'active' : 'lastKnown')} · ${rows.length}`)),
          h('div', { className: 'dsh-jm-toolbar' },
            h(SelectFilter, { label: 'groupBy', value: groupBy, options: ['session', 'ungrouped'], t, onChange: value => {
              preferences.groupBy = value
              setGroupBy(value)
            } }),
            h(SelectFilter, { label: 'sortBy', value: sortBy, options: ['newest', 'oldest', 'kind'], t, onChange: value => {
              preferences.sortBy = value
              setSortBy(value)
            } })),
          navigationError && h('p', { role: 'alert', className: 'dsh-jm-note' }, `${t('navigationFailed')} (${navigationError}).`),
          phase !== 'live' && h('p', { role: 'status', className: 'dsh-jm-note' }, t(phase), ' ',
            phase === 'failed' && h('button', { type: 'button', className: 'dsh-jm-button', onClick: () => {
              setPhase(hasJobs ? 'reconnecting' : 'loading')
              setAttempt(value => value + 1)
            } }, t('retry'))),
          phase === 'live' && !hasJobs && h('p', { className: 'dsh-jm-empty', role: 'status' }, t('empty')),
          h('div', { ref: list }, hasJobs && groups.map(group => h('section', { className: 'dsh-jm-group', key: group.owner?.id ?? 'unowned' },
            grouped && h('h2', { className: 'dsh-jm-group-title' }, h(SessionLink, { owner: group.owner, onOpen, t })),
            h('ul', { className: 'dsh-jm-list' }, group.rows.map(job => h(JobRow, {
              key: job.id, job, showSession: !grouped, now, jobs, t, onOpen,
              expanded: expanded === job.id,
              onToggle: () => setExpanded(value => value === job.id ? null : job.id),
            }))))))))
    }

    function subscribeJobs(remote, jobManager, onRows, onPhase) {
      let disposed = false
      let received = false
      const stream = remote.$stream({
        name: 'Job manager roster',
        async *open(signal) {
          // A clean close after a baseline can happen when the Host plugin reloads.
          // Reopen once here. Connection losses still use Gateway's own recovery.
          for (let attempt = 0; attempt < 2 && !signal.aborted; attempt++) {
            let opened = false
            for await (const frame of jobManager.watch(signal)) {
              if (signal.aborted) return
              opened = true
              yield frame
            }
            if (!opened || signal.aborted) return
            if (attempt === 0 && !disposed) onPhase('reconnecting')
          }
        },
        ended: () => new Error('Job manager roster stream closed'),
        carrierFailed: () => { if (!disposed) onPhase(received ? 'reconnecting' : 'loading') },
      })
      async function follow() {
        try {
          for await (const item of stream) {
            if (disposed) break
            if (!Array.isArray(item.value?.rows)) throw new Error('Invalid Job manager roster frame')
            item.accept()
            received = true
            onRows(item.value.rows)
          }
        } catch (error) {
          if (!disposed) {
            console.warn('Job manager roster', error)
            onPhase('failed')
          }
        }
      }
      void follow()
      return () => {
        disposed = true
        void stream.dispose().catch(error => console.warn('Job manager roster cleanup', error))
      }
    }

    return {
      inject: ['slots', 'locale', 'jobs', 'uiWorkspace', 'remote', 'remoteAccess'],
      async apply(ctx) {
        ctx.effect(() => ctx.locale.register(locale, { en, zh }), 'Job manager translations')
        await ctx.remote.$mount({
          package: 'dsh-job-manager',
          descriptors: [{
            id: 'dsh-job-manager#jobManager/watch', service: 'jobManager', namespace: 'jobManager', method: 'watch',
            mode: 'stream', invocation: { kind: 'direct' }, parameters: [],
            cancellation: { parameter: 'signal' }, result: { mode: 'src-json' },
          }],
        })
        ctx.inject(['remote.jobManager'], scoped => {
          const t = scoped.locale.bind(locale)
          const jobs = scoped.jobs
          const workspace = scoped.uiWorkspace
          const openSession = address => workspace.openSession(address)
          const preferences = { groupBy: 'session', sortBy: 'newest' }
          const remote = scoped.remote
          const jobManager = remote.jobManager
          const subscribe = (onRows, onPhase) => subscribeJobs(remote, jobManager, onRows, onPhase)
          scoped.remoteAccess.whenAccess('jobManager/watch', () => [
            scoped.slots.inject('main', () => scoped.slots.register({
              name: 'main', key: panelId, locale,
              inject: () => ({ jobs, openSession, preferences, subscribe }),
            }, JobManager)),
            scoped.slots.inject('sidebar.panellist', () => scoped.slots.register({
              name: 'sidebar.panellist', id: panelId, order: 20, locale, label: () => t('title'),
            }, SidebarIcon)),
          ])
        })
      },
    }
  },
})
