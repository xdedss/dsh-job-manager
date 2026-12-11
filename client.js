window.__ModuleLoader__.load({
  id: 'dsh-job-manager',
  factory(require) {
    const { createElement: h, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } = require('react')
    const panelId = 'job-manager'
    const locale = 'dsh-job-manager'
    const en = {
      title: 'Job manager', active: 'Active jobs', lastKnown: 'Last known count', groupBy: 'Group by', session: 'Session',
      ungrouped: 'None', sortBy: 'Sort by', newest: 'Newest first', oldest: 'Oldest first', kind: 'Job kind',
      running: 'Running', stopping: 'Stopping', completed: 'Completed', failedJob: 'Failed', killed: 'Stopped',
      unowned: 'Unowned', subagent: 'Subagent', unavailable: 'Session unavailable', recent: 'Recently finished', finishedAt: 'Finished',
      outcome: 'Outcome', details: 'Details', hideDetails: 'Hide details', jobId: 'Job ID', sessionId: 'Session ID',
      startedAt: 'Started', output: 'Live output', retainedOutput: 'Retained output',
      outputConnecting: 'Connecting to output…', noOutput: 'No output yet.',
      outputGap: 'Earlier output is outside the retained window.', latest: 'Jump to latest',
      outputError: 'Live output is unavailable.', empty: 'No active jobs.', loading: 'Connecting to the job registry…',
      reconnecting: 'Reconnecting. Showing the last received jobs.', failed: 'Could not load live jobs.',
      retry: 'Retry', navigationFailed: 'Could not open this session',
      pauseHint: 'Hold Ctrl to pause updates', paused: 'Updates paused. Release Ctrl to resume.',
      search: 'Search jobs', searchHint: 'Search by job ID, session, or command', clearSearch: 'Clear search',
      noMatches: 'No jobs match your search.', command: 'Command', taskLabel: 'Task', copy: 'Copy',
      copied: 'Copied', copyFailed: 'Copy failed', copyCommand: 'Copy command', copyTask: 'Copy task', copyOutput: 'Copy output',
    }
    const zh = {
      title: '后台任务', active: '运行中的任务', lastKnown: '上次收到的任务数', groupBy: '分组', session: '会话',
      ungrouped: '不分组', sortBy: '排序', newest: '最新开始', oldest: '最早开始', kind: '任务类型',
      running: '运行中', stopping: '正在停止', completed: '已完成', failedJob: '失败', killed: '已停止',
      unowned: '无所属会话', subagent: '子代理', unavailable: '会话不可用', recent: '近期结束', finishedAt: '结束时间',
      outcome: '结果', details: '详情', hideDetails: '收起详情', jobId: '任务 ID', sessionId: '会话 ID',
      startedAt: '开始时间', output: '实时输出', retainedOutput: '保留的输出',
      outputConnecting: '正在连接输出…', noOutput: '暂无输出。',
      outputGap: '较早的输出已超出保留范围。', latest: '跳到最新输出',
      outputError: '无法查看实时输出。', empty: '暂无运行中的任务。', loading: '正在连接任务注册表…',
      reconnecting: '正在重新连接，当前显示上次收到的任务。', failed: '无法加载运行中的任务。',
      retry: '重试', navigationFailed: '无法打开此会话',
      pauseHint: '按住 Ctrl 暂停更新', paused: '更新已暂停，松开 Ctrl 后继续。',
      search: '搜索任务', searchHint: '按任务 ID、会话或命令搜索', clearSearch: '清除搜索',
      noMatches: '没有符合搜索条件的任务。', command: '命令', taskLabel: '任务', copy: '复制',
      copied: '已复制', copyFailed: '复制失败', copyCommand: '复制命令', copyTask: '复制任务', copyOutput: '复制输出',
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
      .dsh-jm-pause-hint { display: grid; align-self: center; margin-inline-start: auto; color: var(--dsw-alias-label-secondary); }
      .dsh-jm-pause-hint > span { grid-area: 1 / 1; }
      .dsh-jm-pause-hint .dsh-jm-invisible { visibility: hidden; }
      .dsh-jm-filter { display: inline-flex; align-items: center; gap: 8px; color: var(--dsw-alias-label-secondary); }
      .dsh-jm-search { box-sizing: border-box; display: flex; align-items: center; gap: 8px; min-height: 36px;
        margin: 0 0 16px; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l3); border-radius: 12px;
        color: var(--dsw-alias-label-tertiary); }
      .dsh-jm-search:focus-within { border-color: var(--dsw-alias-state-business-primary); }
      .dsh-jm-search > svg { flex: none; }
      .dsh-jm-search input { flex: 1; min-width: 0; min-height: 34px; padding: 0; border: 0;
        background: transparent; color: var(--dsw-alias-label-primary); font: inherit; }
      .dsh-jm-search input::placeholder { color: var(--dsw-alias-label-secondary); }
      .dsh-jm-search input:focus { outline: none; }
      .dsh-jm-search input::-webkit-search-cancel-button { display: none; }
      .dsh-jm-search .dsh-jm-quiet-button { width: 28px; padding: 0; margin-inline-end: -6px; }
      @media (pointer: coarse) { .dsh-jm-search input { font-size: 16px; } }
      .dsh-jm-select, .dsh-jm-button { min-height: 30px; padding: 3px 9px; border-radius: 8px;
        border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base);
        color: var(--dsw-alias-label-primary); font: inherit; }
      .dsh-jm-select, .dsh-jm-button, .dsh-jm-link { cursor: pointer; }
      .dsh-jm-select:is(:hover, :open), .dsh-jm-button:hover { background: var(--dsw-alias-interactive-bg-hover); }
      .dsh-jm :is(button, select, summary):focus-visible {
        outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px;
      }
      /* Style the native picker itself, which the browser places in the top layer. */
      @supports (appearance: base-select) and selector(::picker(select)) {
        .dsh-jm-select, .dsh-jm-select::picker(select) { appearance: base-select; }
        .dsh-jm-select { gap: 8px; min-inline-size: 132px; }
        .dsh-jm-select::picker-icon { color: var(--dsw-alias-menu-icon); }
        .dsh-jm-select:open::picker-icon { rotate: 180deg; }
        .dsh-jm-select::picker(select) {
          box-sizing: border-box; min-inline-size: 144px; margin-block: 4px; padding: 4px;
          border: 0; border-radius: var(--dsw-radius-lg, 12px);
          background: var(--dsw-specific-menu, var(--dsw-alias-bg-base));
          backdrop-filter: var(--dsw-menu-backdrop-filter);
          --dsw-elevation-stroke-color: var(--dsw-alias-border-l1);
          box-shadow: var(--dsw-elevation-prominent);
          color: var(--dsw-alias-label-primary); font: inherit;
        }
        .dsh-jm-select option { display: flex; align-items: center; gap: 6px; min-height: 34px;
          padding: 6px 8px; border-radius: 8px; cursor: pointer; }
        .dsh-jm-select option:is(:hover, :focus-visible) { background: var(--dsw-alias-interactive-bg-hover); }
        .dsh-jm-select option::checkmark { order: 1; margin-inline-start: auto; color: var(--dsw-alias-menu-icon); }
      }
      .dsh-jm-group { margin-block: 0 22px; }
      .dsh-jm-section-divider { margin: 16px 0; border: 0; border-block-start: 1px solid var(--dsw-alias-border-l3); }
      .dsh-jm-recent summary { width: fit-content; margin: 0 0 8px; padding: 4px 6px; border-radius: 8px;
        color: var(--dsw-alias-label-secondary); font-weight: 600; cursor: pointer; }
      .dsh-jm-recent summary:hover { background: var(--dsw-alias-interactive-bg-hover); }
      .dsh-jm-dot-completed { color: var(--dsw-alias-state-done-primary); }
      .dsh-jm-dot-failed { color: var(--dsw-alias-state-error-primary); }
      .dsh-jm-dot-killed { color: var(--dsw-alias-label-tertiary); }
      .dsh-jm-group-title { margin: 0 0 8px; font-size: 13px; font-weight: 600;
        color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
      .dsh-jm-link { display: inline; max-width: 100%; padding: 0; border: 0; border-radius: 2px;
        background: transparent; color: inherit; font: inherit; text-align: start;
        overflow-wrap: anywhere; text-decoration: underline; text-underline-offset: 3px; }
      .dsh-jm-list { display: flex; flex-direction: column; gap: 2px; list-style: none; margin: 0; padding: 0; }
      .dsh-jm-row[data-collapsed] + .dsh-jm-row[data-collapsed] { border-block-start: 1px solid var(--dsw-alias-border-l2); }
      .dsh-jm-row:not([data-collapsed]) { margin-block: 4px; border: 1px solid var(--dsw-alias-border-l3);
        border-radius: var(--dsw-radius-lg, 12px); }
      .dsh-jm-row-main { display: flex; flex-wrap: wrap; align-items: center; gap: 0 12px; }
      .dsh-jm-row:not([data-collapsed]) .dsh-jm-row-main { padding-block-start: 3px; padding-inline: 3px; }
      .dsh-jm-disclosure { display: flex; flex: 1 1 240px; min-width: 0; align-items: center; gap: 12px;
        padding: 8px; border: 0; border-radius: 12px; background: transparent; color: inherit;
        text-align: start; font: inherit; cursor: pointer; }
      .dsh-jm-disclosure:is(:hover, [aria-expanded='true']) { background: var(--dsw-alias-interactive-bg-hover); }
      .dsh-jm-disclosure:focus-visible { outline-offset: -2px; }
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
      .dsh-jm-row[data-collapsed] { container: dsh-jm-job-row / inline-size; }
      .dsh-jm-row[data-collapsed] .dsh-jm-row-main { flex-wrap: nowrap; gap: 4px; }
      .dsh-jm-row[data-collapsed] .dsh-jm-disclosure { flex: 1; min-height: 28px; gap: 6px; padding: 4px 7px;
        border-radius: var(--dsw-radius-md, 8px); line-height: 17px; }
      .dsh-jm-row[data-collapsed] .dsh-jm-description { display: flex; align-items: baseline; gap: 6px; }
      .dsh-jm-row[data-collapsed] .dsh-jm-label { flex: 1 1 12em; display: block; }
      .dsh-jm-row[data-collapsed] .dsh-jm-meta { flex: none; flex-wrap: nowrap; margin: 0; gap: 6px; white-space: nowrap; }
      .dsh-jm-row[data-collapsed] .dsh-jm-kind { max-width: 6em; overflow: hidden; text-overflow: ellipsis; }
      @container dsh-jm-job-row (max-width: 340px) {
        .dsh-jm-row[data-collapsed] :is(.dsh-jm-kind, .dsh-jm-progress) { display: none; }
      }
      .dsh-jm-row[data-collapsed] .dsh-jm-progress { flex: 0 1 auto; max-width: 24%; margin: 0; font-size: 12px; }
      .dsh-jm-row[data-collapsed] .dsh-jm-row-session { flex: 0 1 auto; max-width: 25%; padding: 0 4px; }
      .dsh-jm-row[data-collapsed] .dsh-jm-row-session > button { display: block; }
      .dsh-jm-row[data-collapsed] .dsh-jm-row-session > button:focus-visible { outline-offset: -2px; }
      .dsh-jm-row[data-collapsed] :is(.dsh-jm-label, .dsh-jm-progress, .dsh-jm-row-session, .dsh-jm-row-session > button) {
        min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .dsh-jm-row[data-collapsed] .dsh-jm-action { display: flex; flex: none; padding: 0; }
      .dsh-jm-details { margin: 0 14px; padding: 12px 0 14px; border-top: 1px solid var(--dsw-alias-border-l1); }
      .dsh-jm-details dl { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 4px 12px; margin: 0 0 12px; }
      .dsh-jm-details dt { color: var(--dsw-alias-label-secondary); }
      .dsh-jm-details dd { margin: 0; overflow-wrap: anywhere; }
      .dsh-jm-code { margin-block-start: 12px; overflow: hidden; border: 1px solid var(--dsw-alias-border-l2);
        border-radius: var(--dsw-radius-lg, 12px); background: var(--dsw-alias-markdown-code-block); }
      .dsh-jm-code-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
        min-height: 32px; gap: 2px 8px; padding: 2px 8px 2px 12px;
        background: var(--dsw-alias-markdown-code-block-banner); }
      .dsh-jm-code-bar h3 { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 500; }
      .dsh-jm-code-actions { display: flex; flex-wrap: wrap; gap: 2px 4px; margin-inline-start: auto; }
      .dsh-jm-quiet-button { display: inline-flex; align-items: center; justify-content: center; gap: 4px;
        min-height: 28px; padding: 0 6px; border: 0; border-radius: var(--dsw-radius-sm, 6px);
        background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; cursor: pointer; }
      .dsh-jm-quiet-button:hover { background: var(--dsw-alias-interactive-bg-hover); }
      .dsh-jm-code .dsh-jm-quiet-button:focus-visible { outline-offset: -2px; }
      .dsh-jm-code-scroll { box-sizing: border-box; max-block-size: min(288px, 45vh); overflow: auto;
        margin: 0; padding: 10px 12px; border-block-start: 1px solid var(--dsw-alias-border-l1);
        font: var(--dsw-font-markdown-code-block, 12px/1.5 monospace); white-space: pre-wrap; overflow-wrap: anywhere; }
      .dsh-jm-code-scroll code { font: inherit; }
      .dsh-jm-code-scroll:focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: -2px; }
      .dsh-jm-code-message { margin: 0; padding: 8px 12px; color: var(--dsw-alias-label-secondary); }
      .dsh-jm-sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden;
        clip-path: inset(50%); white-space: nowrap; }
      .dsh-jm-note { margin: 8px 0; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
      .dsh-jm-empty { padding: 36px 12px; margin: 0; text-align: center; color: var(--dsw-alias-label-secondary); }
    `

    const emptyRows = []
    const emptyRoster = { rows: emptyRows, recent: emptyRows }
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

    function filterJobs(rows, searchTerm) {
      if (searchTerm === '') return rows
      return rows.filter(({ id, label, owner, groupOwner }) => [id, label, owner?.title, owner?.id, groupOwner?.title, groupOwner?.id]
        .some(text => text?.toLowerCase().includes(searchTerm)))
    }

    function groupJobs(rows, groupBy) {
      if (rows.length === 0) return []
      if (groupBy === 'ungrouped') return [{ owner: null, rows }]
      const groups = new Map()
      for (const job of rows) {
        const owner = job.groupOwner ?? job.owner
        const id = owner?.id ?? null
        if (!groups.has(id)) groups.set(id, { owner, rows: [] })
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
      const name = owner.title || owner.id
      const label = owner.address?.kind === 'subagent' ? `${t('subagent')} · ${name}` : name
      if (owner.address === null) return `${label} · ${t('unavailable')}`
      return h('button', { type: 'button', className: 'dsh-jm-link', title: owner.title ? `${label} (${owner.id})` : label,
        onClick: () => onOpen(owner),
      }, label)
    }

    function SelectFilter({ label, value, options, onChange, t }) {
      return h('label', { className: 'dsh-jm-filter' }, t(label),
        h('select', { className: 'dsh-jm-select', value, onChange: event => onChange(event.target.value) },
          options.map(option => h('option', { key: option, value: option }, t(option)))))
    }

    function SearchField({ query, onChange, t }) {
      const input = useRef(null)
      return h('div', { className: 'dsh-jm-search', role: 'search', 'aria-label': t('search') },
        h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, 'aria-hidden': true },
          h('circle', { cx: 7, cy: 7, r: 4 }), h('path', { d: 'm10 10 3 3', strokeLinecap: 'round' })),
        h('input', { ref: input, type: 'search', value: query, 'aria-label': t('search'),
          placeholder: t('searchHint'), autoComplete: 'off', spellCheck: false,
          onChange: event => onChange(event.target.value),
        }),
        query && h('button', { type: 'button', className: 'dsh-jm-quiet-button', title: t('clearSearch'),
          'aria-label': t('clearSearch'), onClick: () => { input.current?.focus(); onChange('') },
        }, h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', stroke: 'currentColor', strokeWidth: 1.5, 'aria-hidden': true },
          h('path', { d: 'm4.5 4.5 7 7m0-7-7 7', strokeLinecap: 'round' }))))
    }

    function CodeBlock({ title, copyLabel, text, message, scrollRef, onScroll, actions, t }) {
      const [feedback, setFeedback] = useState(null)
      const copyAttempt = useRef(0)
      const reset = useRef(null)
      useEffect(() => () => {
        copyAttempt.current++
        clearTimeout(reset.current)
      }, [])

      async function copy() {
        const attempt = ++copyAttempt.current
        clearTimeout(reset.current)
        let outcome = 'copied'
        try {
          await navigator.clipboard.writeText(text)
        } catch {
          outcome = 'copyFailed'
        }
        if (attempt !== copyAttempt.current) return
        setFeedback(outcome)
        reset.current = setTimeout(() => setFeedback(null), 1800)
      }

      return h('div', { className: 'dsh-jm-code' },
        h('div', { className: 'dsh-jm-code-bar' }, h('h3', null, title),
          h('div', { className: 'dsh-jm-code-actions' }, actions,
            text && h('button', { type: 'button', className: 'dsh-jm-quiet-button',
              'aria-label': copyLabel, title: copyLabel, onClick: copy,
            }, h('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.25, 'aria-hidden': true },
              h('rect', { x: 5.5, y: 4.5, width: 7.5, height: 9, rx: 1.25 }),
              h('path', { d: 'M4 11.5H3.75A1.25 1.25 0 0 1 2.5 10.25v-7A1.25 1.25 0 0 1 3.75 2h6.5', strokeLinecap: 'round' })),
            t(feedback ?? 'copy'))),
          h('span', { className: 'dsh-jm-sr-only', role: 'status' }, feedback && t(feedback))),
        text ? h('pre', { ref: scrollRef, className: 'dsh-jm-code-scroll', tabIndex: 0, role: 'region', 'aria-label': title, onScroll },
          h('code', null, text)) : message)
    }

    function watchControlKey(view, onChange) {
      const lifetime = new AbortController()
      const options = { capture: true, passive: true, signal: lifetime.signal }
      const update = event => onChange(event.ctrlKey)
      const resume = () => onChange(false)
      view.addEventListener('keydown', update, options)
      view.addEventListener('keyup', update, options)
      view.addEventListener('pointerdown', update, options)
      view.addEventListener('blur', resume, { signal: lifetime.signal })
      view.document.addEventListener('visibilitychange', () => {
        if (view.document.hidden) resume()
      }, { signal: lifetime.signal })
      return () => lifetime.abort()
    }

    function Output({ job, jobs, finished, heldOutput, t }) {
      const ownerId = job.owner?.id
      const title = t(finished ? 'retainedOutput' : 'output')
      const output = useRef(null)
      const [following, setFollowing] = useState(true)
      useEffect(() => jobs.observe(ownerId, job.id), [jobs, ownerId, job.id])
      const subscribeOutput = useCallback(listener => jobs.state.subscribe(listener), [jobs])
      const observed = useSyncExternalStore(subscribeOutput,
        () => (heldOutput ?? jobs.state.getSnapshot().observed)[job.id])
      const text = observed?.text
      useLayoutEffect(() => {
        if (following && output.current) output.current.scrollTop = output.current.scrollHeight
      }, [following, text])
      return h('div', null,
        h(CodeBlock, { title, copyLabel: t('copyOutput'), text, t, scrollRef: output,
          onScroll: event => {
            const { scrollHeight, scrollTop, clientHeight } = event.currentTarget
            setFollowing(scrollHeight - scrollTop - clientHeight < 8)
          },
          actions: text && !following && h('button', { type: 'button', className: 'dsh-jm-quiet-button',
            onClick: () => { output.current?.focus({ preventScroll: true }); setFollowing(true) },
          }, t('latest')),
          message: h('p', { className: 'dsh-jm-code-message', role: 'status', title: observed?.error },
            t(observed?.error ? 'outputError' : observed === undefined ? 'outputConnecting' : 'noOutput')),
        }),
        observed?.gapBefore && h('p', { className: 'dsh-jm-note' }, t('outputGap')),
        text && observed?.error && h('p', { className: 'dsh-jm-note', role: 'status', title: observed.error }, t('outputError')))
    }

    function JobDetails({ id, job, jobs, finished, heldOutput, t }) {
      const start = new Date(job.startedAt)
      const end = Number.isFinite(job.finishedAt) ? new Date(job.finishedAt) : null
      const shell = job.kind === 'pwsh' || job.kind === 'bash'
      return h('div', { id, className: 'dsh-jm-details' },
        h('dl', null,
          h('dt', null, t('jobId')), h('dd', null, h('code', null, job.id)),
          job.owner && h('dt', null, t('sessionId')), job.owner && h('dd', null, h('code', null, job.owner.id)),
          h('dt', null, t('startedAt')), h('dd', null, h('time', { dateTime: start.toISOString() }, start.toLocaleString())),
          end && h('dt', null, t('finishedAt')), end && h('dd', null, h('time', { dateTime: end.toISOString() }, end.toLocaleString())),
          job.detail && h('dt', null, t('outcome')), job.detail && h('dd', null, job.detail)),
        job.label && h(CodeBlock, { title: t(shell ? 'command' : 'taskLabel'),
          copyLabel: t(shell ? 'copyCommand' : 'copyTask'), text: job.label, t,
        }),
        (!finished || job.outputAvailable) && h(Output, { job, jobs, finished, heldOutput, t }))
    }

    function JobRow({ job, showSession, now, expanded, onToggle, onOpen, jobs, heldOutput, t, finished = false }) {
      const detailsId = useId()
      const titleId = `${detailsId}-title`
      const actionId = `${detailsId}-action`
      const statusId = `${detailsId}-status`
      const extra = finished ? job.detail : job.progress
      return h('li', { className: 'dsh-jm-row', 'data-dsh-jm-row': job.id, 'data-collapsed': expanded ? undefined : '' },
        h('div', { className: 'dsh-jm-row-main' },
          showSession && h('span', { className: 'dsh-jm-row-session' }, h(SessionLink, { owner: job.owner, onOpen, t })),
          h('button', { type: 'button', className: 'dsh-jm-disclosure', 'data-dsh-jm-disclosure': job.id, 'aria-expanded': expanded,
            'aria-controls': expanded ? detailsId : undefined, 'aria-labelledby': `${titleId} ${actionId}`,
            'aria-describedby': statusId, onClick: onToggle },
            h('span', { className: 'dsh-jm-description' },
              h('span', { id: titleId, className: 'dsh-jm-label', title: expanded ? undefined : job.label }, job.label || job.id),
              h('span', { id: statusId, className: 'dsh-jm-meta' },
                h('span', { className: 'dsh-jm-kind' }, job.kind),
                h('span', { className: 'dsh-jm-status' },
                  h('span', { className: `dsh-jm-dot dsh-jm-dot-${job.status}`, 'aria-hidden': true }),
                  t(job.status === 'failed' ? 'failedJob' : job.status)),
                (!finished || Number.isFinite(job.finishedAt)) && h('span', { className: 'dsh-jm-time' },
                  elapsed(job.startedAt, finished ? job.finishedAt : now))),
              extra && h('span', { className: 'dsh-jm-progress', title: expanded ? undefined : extra }, extra)),
            h('span', { className: 'dsh-jm-action' },
              h('span', { id: actionId, className: expanded ? undefined : 'dsh-jm-sr-only' }, t(expanded ? 'hideDetails' : 'details')),
              !expanded && h('svg', { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', 'aria-hidden': true },
                h('path', { d: 'm3 4.5 3 3 3-3', stroke: 'currentColor', strokeWidth: 1.25, strokeLinecap: 'round', strokeLinejoin: 'round' }))))),
        expanded && h(JobDetails, { id: detailsId, job, jobs, finished, heldOutput, t }))
    }

    function JobManager({ usePanelInfo, ...props }) {
      const selected = usePanelInfo(info => info.activePanelId === panelId)
      return selected ? h(ActiveJobManager, props) : null
    }

    function ActiveJobManager({ t, jobs, subscribe, openSession, preferences, observeControl }) {
      const [roster, setRoster] = useState(emptyRoster)
      const { rows, recent } = roster
      const [recentOpen, setRecentOpen] = useState(true)
      const [searchRecentOpen, setSearchRecentOpen] = useState(true)
      const [phase, setPhase] = useState('loading')
      const [attempt, setAttempt] = useState(0)
      const [navigationError, setNavigationError] = useState(null)
      const [expanded, setExpanded] = useState(null)
      const [groupBy, setGroupBy] = useState(preferences.groupBy)
      const [sortBy, setSortBy] = useState(preferences.sortBy)
      const [query, setQuery] = useState('')
      const searchTerm = query.trim().toLowerCase()
      const showRecent = searchTerm ? searchRecentOpen : recentOpen
      const [now, setNow] = useState(Date.now)
      const [heldOutput, setHeldOutput] = useState(null)
      const paused = heldOutput !== null
      const holding = useRef(false)
      const pendingRoster = useRef(null)
      const pendingPhase = useRef(null)
      const heading = useRef(null)
      const list = useRef(null)
      const recentSummary = useRef(null)
      const focusBeforeUpdate = useRef(null)
      const hasJobs = rows.length > 0
      const ticking = !paused && phase === 'live' && hasJobs
      const visibleRows = useMemo(() => filterJobs(rows, searchTerm), [rows, searchTerm])
      const visibleRecent = useMemo(() => filterJobs(recent, searchTerm), [recent, searchTerm])
      const activeGroups = useMemo(() => {
        const compare = sortRows[sortBy]
        return groupJobs(visibleRows.slice().sort((a, b) => compare(a, b) || a.id.localeCompare(b.id)), groupBy)
      }, [visibleRows, groupBy, sortBy])
      const recentGroups = useMemo(() => groupJobs(visibleRecent, groupBy), [visibleRecent, groupBy])

      const publishRoster = useCallback(next => {
        const focused = list.current?.ownerDocument.activeElement
        focusBeforeUpdate.current = list.current?.contains(focused)
          ? {
            element: focused,
            jobId: focused.closest('[data-dsh-jm-row]')?.dataset.dshJmRow,
            inRecent: recentSummary.current?.parentElement.contains(focused),
          }
          : null
        setRoster(next)
        setExpanded(id => next.rows.some(job => job.id === id) || next.recent.some(job => job.id === id) ? id : null)
        setNow(Date.now())
      }, [])

      useLayoutEffect(() => observeControl(held => {
        if (holding.current === held) return
        holding.current = held
        setHeldOutput(held ? jobs.state.getSnapshot().observed : null)
        if (held) return

        if (pendingRoster.current !== null) publishRoster(pendingRoster.current)
        if (pendingPhase.current !== null) setPhase(pendingPhase.current)
        pendingRoster.current = null
        pendingPhase.current = null
        setNow(Date.now())
      }), [observeControl, jobs, publishRoster])

      useEffect(() => {
        const onPhase = next => {
          if (holding.current) pendingPhase.current = next
          else setPhase(next)
        }
        return subscribe(next => {
          // The Host sends full snapshots. Catch up in one update when Ctrl is released.
          if (holding.current) pendingRoster.current = next
          else publishRoster(next)
          onPhase('live')
        }, onPhase)
      }, [subscribe, attempt, publishRoster])

      useLayoutEffect(() => {
        const previous = focusBeforeUpdate.current
        focusBeforeUpdate.current = null
        if (!previous || previous.element.isConnected) return
        const doc = previous.element.ownerDocument
        if (doc.activeElement !== doc.body) return
        const moved = previous.jobId && list.current?.querySelector(`[data-dsh-jm-disclosure="${CSS.escape(previous.jobId)}"]`)
        const movedToRecent = recent.some(job => job.id === previous.jobId)
        const focusTarget = moved || ((movedToRecent || previous.inRecent) && recentSummary.current) || heading.current
        focusTarget?.focus()
      }, [roster])

      useEffect(() => {
        if (!ticking) return
        const timer = setInterval(() => {
          if (!holding.current) setNow(Date.now())
        }, 1000)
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
      const renderGroups = (groups, finished = false) => groups.map(group =>
        h('section', { className: 'dsh-jm-group', key: group.owner?.id ?? 'unowned' },
          grouped && h('h2', { className: 'dsh-jm-group-title' }, h(SessionLink, { owner: group.owner, onOpen, t })),
          h('ul', { className: 'dsh-jm-list' }, group.rows.map(job => h(JobRow, {
            key: job.id, job, showSession: !grouped || group.owner?.id !== job.owner?.id, now, jobs, heldOutput, t, onOpen, finished,
            expanded: expanded === job.id,
            onToggle: () => setExpanded(value => value === job.id ? null : job.id),
          })))))
      return h('div', { className: 'dsh-jm' },
        h('style', null, css),
        h('div', { className: 'dsh-jm-content' },
          h('header', { className: 'dsh-jm-heading' }, h('h1', { ref: heading, tabIndex: -1 }, t('title')),
            (phase === 'live' || hasJobs) && h('span', { className: 'dsh-jm-count' },
              `${t(phase === 'live' ? 'active' : 'lastKnown')} · ${searchTerm ? `${visibleRows.length}/${rows.length}` : rows.length}`)),
          h(SearchField, { query, t, onChange: value => {
            setQuery(value)
            if (value.trim()) setSearchRecentOpen(true)
          } }),
          h('div', { className: 'dsh-jm-toolbar' },
            h(SelectFilter, { label: 'groupBy', value: groupBy, options: ['session', 'ungrouped'], t, onChange: value => {
              preferences.groupBy = value
              setGroupBy(value)
            } }),
            h(SelectFilter, { label: 'sortBy', value: sortBy, options: ['newest', 'oldest', 'kind'], t, onChange: value => {
              preferences.sortBy = value
              setSortBy(value)
            } }),
            h('span', { className: 'dsh-jm-pause-hint', role: 'status' },
              h('span', { className: paused ? 'dsh-jm-invisible' : undefined }, t('pauseHint')),
              h('span', { className: paused ? undefined : 'dsh-jm-invisible' }, t('paused')))),
          navigationError && h('p', { role: 'alert', className: 'dsh-jm-note' }, `${t('navigationFailed')} (${navigationError}).`),
          phase !== 'live' && h('p', { role: 'status', className: 'dsh-jm-note' }, t(phase), ' ',
            phase === 'failed' && h('button', { type: 'button', className: 'dsh-jm-button', onClick: () => {
              setPhase(hasJobs ? 'reconnecting' : 'loading')
              setAttempt(value => value + 1)
            } }, t('retry'))),
          phase === 'live' && (searchTerm ? visibleRows.length + visibleRecent.length === 0 : !hasJobs)
            && h('p', { className: 'dsh-jm-empty', role: 'status' }, t(searchTerm ? 'noMatches' : 'empty')),
          h('div', { ref: list },
            activeGroups.length > 0 && h('section', { 'aria-label': t('active') }, renderGroups(activeGroups)),
            visibleRecent.length > 0 && (!searchTerm || visibleRows.length > 0) && h('hr', { className: 'dsh-jm-section-divider' }),
            visibleRecent.length > 0 && h('section', { 'aria-label': t('recent') },
              h('details', { className: 'dsh-jm-recent', open: showRecent,
                onToggle: event => {
                  const open = event.currentTarget.open
                  if (searchTerm) setSearchRecentOpen(open)
                  else setRecentOpen(open)
                },
              },
                h('summary', { ref: recentSummary }, `${t('recent')} · ${visibleRecent.length}`),
                showRecent && renderGroups(recentGroups, true))))))
    }

    function subscribeJobs(remote, jobManager, onRoster, onPhase) {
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
            const { rows, recent = emptyRows } = item.value ?? {}
            if (!Array.isArray(rows) || !Array.isArray(recent)) throw new Error('Invalid Job manager roster frame')
            item.accept()
            received = true
            onRoster({ rows, recent })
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
          scoped.remoteAccess.whenAccess('jobManager/watch', function* () {
            // Track the modifier before panel selection so Ctrl-clicking the sidebar can open paused.
            let controlHeld = false
            const controlListeners = new Set()
            const observeControl = listener => {
              controlListeners.add(listener)
              listener(controlHeld)
              return () => { controlListeners.delete(listener) }
            }
            yield scoped.effect(() => watchControlKey(window, held => {
              if (held === controlHeld) return
              controlHeld = held
              for (const listener of controlListeners) listener(held)
            }), 'Job manager Ctrl tracking')
            yield scoped.slots.inject('main', () => scoped.slots.register({
              name: 'main', key: panelId, locale,
              inject: () => ({ jobs, openSession, preferences, subscribe, observeControl }),
            }, JobManager))
            yield scoped.slots.inject('sidebar.panellist', () => scoped.slots.register({
              name: 'sidebar.panellist', id: panelId, order: 20, locale, label: () => t('title'),
            }, SidebarIcon))
          })
        })
      },
    }
  },
})
