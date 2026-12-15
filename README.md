# Job manager for DeepSeek Harness

Job manager (后台任务) adds a left-sidebar panel to [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness). It shows active and recently finished jobs across the current Desktop Host and lets you jump to the conversation that owns a job. The panel supports English and Simplified Chinese.

## Install

Supported DSH Desktop versions on Windows are `0.2.2-rc.5`, `0.3.0-rc.1`, and `0.3.0-rc.2`.

1. Clone this repository, or download and extract a copy.
2. In DSH Desktop, open **Plugins → Add plugin** and select the directory containing `package.json`.
3. Open **Job manager** from the left sidebar. If the entry has yet to appear, reload the Desktop window.

DSH links a local installation to the directory you selected. To uninstall, remove **Job manager** from **Plugins**.

## Use

| To | Do this |
| --- | --- |
| Find a job | Use **Search jobs** to filter both lists by job ID, session name, session ID, or command text. Search is case-insensitive. For subagent jobs, the owning session and the top-level conversation are both searchable. |
| Group or sort jobs | Choose **Session** or **None** under **Group by**. Session groups include nested subagent jobs under their top-level conversation. **Sort by** orders active jobs by start time or job kind. Recently finished jobs stay newest finish first within each group or across the flat list. |
| Open a conversation | Click a session name. A subagent row links to its own session, and the group header opens the top-level conversation. |
| Read or copy command and output | Expand a job to see its details and any retained output. Long text scrolls within its code block. **Copy** copies the full contents of that block. |
| Hold the list still | Hold **Ctrl** to freeze the roster, elapsed times, and expanded output while you interact. Release it to catch up. Switching away from the window also resumes updates. |

## Job scope and live updates

- **Active jobs** shows running and stopping jobs in the Host's job registry. A foreground PowerShell command can appear while DSH is waiting on its registered job.
- **Recently finished** shows up to ten completed, stopped, or failed jobs. It starts with records still held by DSH and includes jobs that finish while the panel is open, even those that finish between live updates.
- The roster is read-only and available to the Host owner. The panel closes its roster subscription and stops its elapsed-time clock on navigation away. It observes job output only while the relevant details are open.

## Develop

Install the source directory directly as a DSH bundle. The runtime uses the services and React supplied by DSH.

| File | Role |
| --- | --- |
| [`index.js`](index.js) | Host plugin that follows DSH job lifecycle events and exposes an owner-only roster stream. |
| [`client.js`](client.js) | Client plugin that registers the sidebar entry, panel, and controls. |
| [`cordis.patch.yml`](cordis.patch.yml) | DSH Loader entry for the bundle. |
| [`locale/`](locale/) | English and Simplified Chinese metadata for DSH Plugin Manager. |

## License

[MIT](LICENSE)
