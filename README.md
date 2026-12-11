# Job manager

Open **Job manager** (**后台任务**) in the DeepSeek Harness left sidebar. It shows the active jobs in the current Desktop Host. Pick **Session** or **None** under **Group by** and choose a sort order. A session name opens its conversation, including local subagent conversations when their address is available. Expand a job for its full label, ID, start time, status, and retained output. Long commands and output scroll in code blocks. Each **Copy** button copies the full contents of its block.

Use **Search jobs** to filter both sections by job ID, session name, session ID, or command text. For subagent jobs, either the owning session or the top-level conversation can match.

The active list includes jobs that are running or stopping. **Recently finished** shows up to ten completed, stopped, or failed jobs, even if they ran too briefly to appear in the active list. It starts with recent records still held by DSH and adds jobs that finish while the panel is open. **Group by** applies to both lists. Subagent jobs appear under the top-level conversation and keep a link to their owning subagent session. **Sort by** orders the active list, and recently finished jobs are shown newest finish first within each group or in the flat list.

A foreground command can appear while PowerShell is waiting on a registered job. Scheduled reminders and ordinary model turns use their own DSH surfaces. An unowned job has no conversation link.

Hold **Ctrl** while the panel is open to pause the roster, elapsed times, and expanded output. Release it to catch up to the latest view. Losing window focus also resumes updates.

The roster is read only and available to the Host owner. The panel releases its roster subscription and clock on navigation away. Expanded output uses the built-in non-consuming job observer and closes with the details or the panel.

## Install locally

In DSH Desktop 0.2.2-rc.5, select this directory via **Plugins → Add plugin**. Reload the Desktop view if its sidebar is already open and the new entry has not appeared. The profile links this directory, so keep it at its installed location. Remove the bundle via **Plugins** to uninstall it.
