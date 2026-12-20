---
layout: page
lang: en
media_preview: true
blog: true
day_order: 1
date: "2026-12-20"
translation_of: /wiki/pi-herdr/
title: How I run multiple Pi agents in Herdr
description: Two Pi agents check how my blog sorts posts. Follow their work in Herdr, send a change for review, and track both agents on one task in pi-tasks.
keywords: Pi Herdr pi-herdr-agents pi-agent-profiles pi-ask pi-tasks
---

I published [my Pi setup](/setup/pi/) and [my Herdr setup](/setup/herdr/) on December 19. Which post comes first on the blog? Does the homepage put them in the same order?

I gave the parent Pi session a single prompt.

> Ask two scouts to check the posts and templates. Compare the blog and homepage sort order.

[![The parent session t1 has a solid yellow dot. The rings beside articles and review are spinning. The task panel shows 0/2.](/public/en/pi-herdr/parent.webp)](/public/en/pi-herdr/parent.webp)

I wrote [pi-herdr-agents](https://github.com/jwu/pi-herdr-agents/tree/v0.13.3) so Pi sessions can find each other and exchange messages through Herdr Core. [My Herdr sidebar](/setup/herdr/) shows which agent started each session and who's still working.

## Start two scouts

{% include terminal-demo.html folder="en/pi-herdr" clip="dispatch" width="1968" height="1420" label="The parent t1 starts articles and review. Both appear in the sidebar, and the task panel shows what each one is checking." %}

Watch `articles` and `review` appear under **Agents** on the left. On the right, **Tasks** lists both terminal addresses, `t2` and `t3`, under one task. All three Pi sessions run in a copy of the project. I used a local model with scripted replies to control the timing and content of the demos.

The model calls `hc_subagent` once per scout. Each call starts a separate Pi process in a new Herdr Core terminal.

[![The parent extension runs hc run twice through Herdr Core. Herdr App can attach to either child terminal.](/public/en/pi-herdr/launch.svg)](/public/en/pi-herdr/launch.svg)

### What happens during a launch

The parent creates two tasks, then starts `articles`. In JavaScript notation, the first `hc_subagent` call looks like this.

```js
hc_subagent({
  agent: "scout",
  name: "articles",
  labels: { "pi-tasks.task-id": "1" },
  task: "Check blog, date, and day_order on both setup posts."
})
```

1. The extension looks up the `scout` profile from the parent's working directory. It selects the model, thinking level, and tools and passes the role prompt to the child.
2. It runs `hc run` with `--parent` for the parent terminal and `--cwd` for the working directory. Herdr Core returns the new terminal's address.
3. Once Pi is ready, the extension uses `hc send` to type and submit the first task. `first_message.sent` reports delivery. `first_message.started` tells you whether the extension saw a new turn begin.
4. The call returns as soon as the extension delivers the task. The parent can now launch another `scout` named `review` to read `wiki/index.html` and `index.html`.

`agent` selects a profile. `name` identifies this particular terminal. The two scouts have separate conversations but share a working directory by default. If both edit `index.html`, one can overwrite the other's changes. The `scout` profile tells both to read local files only and report paths, line numbers, and findings.

After the second call, look for `review` under **Spaces**. Its address matches the `address` in the tool result, `t3`. Its `parent` is `t1`.

[![The address t3 beside review in Spaces matches the address returned by hc_subagent.](/public/en/pi-herdr/launch.webp)](/public/en/pi-herdr/launch.webp)

Children run in the background by default (`tab: "hidden"`). If your parent terminal is in a Herdr workspace, pass `tab: "shared"` to both calls to see the scouts together. The first call opens a tab and the second reuses it. Use `"new"` for a separate tab per child or `"self"` for the parent's tab.

### Inspect the terminals

The extension exposes [eight Pi tools](https://github.com/jwu/pi-herdr-agents/blob/v0.13.3/extensions/hc-tools.ts). [HcClient](https://github.com/jwu/pi-herdr-agents/blob/v0.13.3/extensions/hc-client.ts#L68-L103) runs `hc` commands and reads their `--json` output.

| Pi tool | What the extension does |
| --- | --- |
| <code class="pi-tool">hc_subagent</code> | Starts Pi with `hc run --bg`, checks readiness with `hc wait` and `hc get`, then submits the task with `hc send`. |
| <code class="pi-tool">hc_agents</code> | Uses `hc get` and `hc ls --all --label` to find related sessions. Root sessions can also see other roots. |
| <code class="pi-tool">hc_ls</code> | Runs `hc ls` to list terminals, including ordinary shells. `--all` includes finished terminals. |
| <code class="pi-tool">hc_send</code> | Looks up the recipient's inbox with `hc get`. Writes a message file locally or uses `hc file write --on` for a remote machine. |
| <code class="pi-tool">hc_read</code> | Finds the Pi session file with `hc get` and reads recent messages with `hc file read`. Uses `hc read --lines 0` for the screen. |

To check on `articles`, ask the parent to call `hc_agents` or run these commands in a shell.

```sh
hc ls --table
hc get --json t2 | jq '{address,parent,state,status}'
```

[![The shell lists t1, t2, and t3. The parent of t2 is t1 and its status is working.](/public/pi-herdr/cli.webp)](/public/pi-herdr/cli.webp)

`state: live` means the Pi process is running. `status.state: working` means the agent is busy. After the reply, `status.state` changes to `done`. You can still ask a follow-up in the same terminal.

The parent uses the remaining three tools to manage its direct children.

| Pi tool | What the extension does |
| --- | --- |
| <code class="pi-tool">hc_renew</code> | Enters `/new` with `hc keys`, uses `hc get` to verify the new session ID, then submits a task with `hc send`. The terminal address stays the same. |
| <code class="pi-tool">hc_stop</code> | Interrupts a turn with `hc interrupt` or ends the Pi process with `hc kill`. |
| <code class="pi-tool">hc_rm</code> | Checks the process with `hc get`, stops it if necessary, and waits for it to exit before removing the record with `hc rm`. |

### Try it in your project

I used Pi 1.10.0, Herdr App 0.1.21, and Herdr Core 0.1.23. Install [Pi](/setup/pi/) and [Herdr](/setup/herdr/) and configure a model in Pi. Run these commands from your project root. They also install the task panel and question dialog used below.

```sh
pi install npm:@johnnywu/pi-herdr-agents
pi install npm:@johnnywu/pi-tasks
pi install npm:@johnnywu/pi-ask
hc run --bg --name pi-lead -- "$(command -v pi)"
hc attach pi-lead
```

If the parent is still running, use the last command to reconnect. I usually start `pi` directly in a Herdr App terminal. If the model can't find `hc_subagent`, run `echo "$HC_TERMINAL_ID"` in the shell that starts Pi. The extension uses that variable to identify its terminal.

I opened a **Shell** tab in the same workspace. Its address, `t4`, appears in `hc ls`. The **Agents** list shows only the Pi sessions here.

[![The Shell tab shows Pi and Core versions and the shell address t4. Three Pi sessions appear under Agents.](/public/pi-herdr/install.webp)](/public/pi-herdr/install.webp)

## Send a change for review

I removed the same-day sort from the blog template in a project copy. I asked `coder` (`t2`) to restore it and `review` (`t3`) to compare the change with the homepage. I scripted the local model's messages and replies. The agents edited and read the actual files in the copy.

{% include terminal-demo.html folder="en/pi-herdr" clip="mail" width="1968" height="1420" label="Review catches the reversed sort order. Coder adds reverse and requests another review. Review reports success to the parent, who checks the templates and closes both children." %}

Follow the arrows in **Agents**. The first three messages go between the children. Only the fourth goes to the parent, `t1`.

[![Coder and review address each other directly for two rounds. Review omits target to report to the parent, who verifies the change and removes t2 and t3.](/public/en/pi-herdr/hc-send.svg)](/public/en/pi-herdr/hc-send.svg)

### Find the recipient with hc_agents

In the demo, `coder` and `review` each call `hc_agents()` to find the other. The caller appears under `self`, so `coder` finds `review` (`t3`) under `siblings`. If the parent made the same call, it would find `t3` under `children`.

For this diagram, imagine a second root, `t4`, with a child, `t5`. Each row shows the addresses returned to one caller.

[![The roots t1 and t4 see each other as peers. Children t2 and t3 see each other as siblings. Terminal t5 sees only itself and its parent t4.](/public/en/pi-herdr/hc-agents.svg)](/public/en/pi-herdr/hc-agents.svg)

The extension [groups terminals by parent](https://github.com/jwu/pi-herdr-agents/blob/v0.13.3/extensions/hc-client.ts#L135-L158). `children` includes only direct children. `siblings` excludes the caller. Only root sessions see `peers`, so `t1` can find `t4` but can't see `t5`. A root on another machine can appear in `peers` if Core connects to that machine and the root runs the extension.

### Deliver a message without touching the editor

The CLI command `hc send` pastes text into a terminal and presses `Enter`. That works for the first task because a new child is waiting for input. Later, I might have a half-written draft in `review`. A forced `Enter` could even submit an answer in an open dialog.

I [switched subsequent messages to inbox delivery](https://github.com/jwu/pi-herdr-agents/commit/68853e5). The Pi tool `hc_send` writes to a [per-terminal inbox](https://github.com/jwu/pi-herdr-agents/blob/v0.13.3/extensions/hc-mailbox.ts), so `coder` can finish its turn while I keep typing. Here's the first request `coder` sends in the demo.

```js
hc_send({ target: "t3", message: "Blog sorted by day_order. Please review." })
```

1. When `t3` starts, the extension creates a directory under `~/.pi/herdr-inbox/`. It publishes the path in the terminal label `pi-herdr-agents.inbox-path`.
2. The sender reads the label with `hc get t3`. It checks the Core ID, terminal ID, and creation time in the path in case another terminal later reuses `t3`.
3. The extension writes one JSON file per message with an ID, sender, timestamp, and body. Locally, it [writes a temporary file and renames it](https://github.com/jwu/pi-herdr-agents/blob/v0.13.3/extensions/hc-mailbox.ts#L129-L138). The final name contains the timestamp and message ID. The recipient ignores `.tmp` files so it never reads a partial message.

Once the write succeeds, `hc_send` returns this result to `coder`.

```json
{
  "target": "t3",
  "queued": true,
  "id": "9f2c8fd0-a066-4637-b8ae-b7f6db060e83"
}
```

**`queued: true` confirms only that the message reached the inbox.** In `review`, **Herdr Inbox (1)** still shows `pending` above the editor.

[![The first review request is pending in Herdr Inbox (1) above the editor.](/public/en/pi-herdr/inbox.webp)](/public/en/pi-herdr/inbox.webp)

### When does Pi read the message?

The extension watches the inbox directory and scans it every two seconds in case it misses a notification. It lists files with `readdir`, sorts them by name, and uses `readFile` for messages still awaiting delivery. Input you've already submitted takes priority.

| Recipient's state | What happens to the message |
| --- | --- |
| Running a tool | The extension appends messages in order after the tool returns and before the next turn. |
| Idle | The extension calls `pi.sendMessage` with `triggerTurn: true` to start a turn. |
| Waiting for your answer | The inbox shows `blocked` until the dialog closes. |
| Interrupted with `Esc` | The inbox shows `paused` until you submit new input or switch sessions. |

The extension deletes the file only after it confirms that Pi recorded the message ID in the session. Near the end of the demo, `[hc-message] from t3` appears in the parent's conversation. The parent moves from **Done** to **Working**.

[![The parent resumes work after receiving the second review from t3. Both children are idle.](/public/en/pi-herdr/report.webp)](/public/en/pi-herdr/report.webp)

### How much gets written to disk?

The English message above takes 40 bytes in UTF-8. The JSON file also includes the sender, timestamp, and other metadata.

In a separate test, I used the original Chinese request for ten trials in a temporary directory. Its body took 44 bytes in UTF-8. Each JSON file took 181–182 bytes. File size alone can't tell you how many bytes reached the SSD.

On my Mac, the inbox lives on an APFS data volume. The recipient may read a new message from the system cache. The extension doesn't call `fsync` per message, so the system can combine writes. Creating, renaming, and deleting files still updates filesystem metadata.

The in-memory `inFlight` set prevents duplicate submissions during delivery. An empty scan only lists the directory. An open dialog can cause [repeated reads](https://github.com/jwu/pi-herdr-agents/blob/v0.13.3/extensions/hc-mailbox.ts#L502-L528) of queued files. Keeping those files lets the extension resume delivery after `/reload`.

### Check a missing report

The extension alerts the parent if a child needs human input or still fails after retries. `silent_done` means the child finished its turn normally but didn't successfully report back.

Ask the parent to call `hc_read`. By default it reads recent conversation from the Pi session file and falls back to the screen. To inspect the options in a dialog, request `source: "screen"` directly.

For the original sorting question, I ran `hc read t3 --lines 0` in a shell and used `rg` to find `day_order` and the verification result.

[![The shell shows lines from the screen of t3 that mention day_order and the final checks.](/public/en/pi-herdr/screen.webp)](/public/en/pi-herdr/screen.webp)

### Follow up, start fresh, or close the terminal

Use `hc_send` to continue the conversation. To pause the current turn, use `hc_stop` with `interrupt`. To end Pi but keep the terminal record, choose `kill`. Use `hc_rm` to remove the record as well.

For a fresh review, call `hc_renew` on an idle or done direct child. The child keeps its address, role, and model and starts a new conversation. Undelivered messages go back to the caller in `returned_messages`. Start another terminal to change the model or role.

After the demo, I stopped `review` separately. Only `articles` remained in the sidebar. `hc get t3` still returned a record with `state: finished`.

[![After review stops, t2 is live and t3 is finished. Only articles remains in the sidebar under the parent.](/public/pi-herdr/lifecycle.webp)](/public/pi-herdr/lifecycle.webp)

## Define a scout for your project

I moved the profile code shared by `pi-subagents` and `pi-herdr-agents` into [pi-agent-profiles](https://github.com/jwu/pi-agent-profiles/tree/v0.5.0). With `pi-config`, I can also select the same profile for a parent session with `pi --agent`.

I keep [my usual scout](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/agents/scout.md) in `~/.pi/agent/agents/`. To give the blog its own read-only scout, create `.pi/agents/scout.md` in the project.

```markdown
---
name: scout
description: Check post metadata and templates for blog inclusion and sort order
models: magpie/deepseek/deepseek-flash
thinking: off
thinkingLevels: off, low
tools: read, grep, find, ls
maxDepth: 0
---

Read local files only. Report the relevant front matter fields and values.
Identify the template lines that filter and sort posts.
Use hc_send to report paths, line numbers, and findings to the parent.
```

Run `pi --list-models` and replace my DeepSeek Flash ID with one you have configured, or omit `models`. I used `local-demo/demo` for the recording. Both `articles` and `review` use the `scout` profile.

[![The project profile names the scout role used by both articles and review.](/public/en/pi-herdr/profile.webp)](/public/en/pi-herdr/profile.webp)

The [profile loader](https://github.com/jwu/pi-agent-profiles/blob/v0.5.0/src/agent-profile.ts#L351-L383) reads global profiles first. A project profile with the same `name` overrides the global one. Within a directory, the first valid definition in filename order wins.

Between the `---` lines, write one `key: value` per line. Use comma-separated lists on a single line. The parser skips blank lines and full-line `#` comments. It doesn't support multiline YAML lists. Field names are case-sensitive. An unknown field causes a warning and the loader skips the profile.

The body after the second `---` is the role prompt. The default, `systemPrompt: append`, adds it to Pi's system prompt. `replace` replaces the base prompt and keeps project context. `replace-all` drops project context too.

Open `articles` in a tab to see the scout read the Pi post and then the Herdr post.

[![The articles tab shows the front matter of setup/herdr.md with day_order set to 2.](/public/en/pi-herdr/articles.webp)](/public/en/pi-herdr/articles.webp)

### Choose a model

The profile's `models` list accepts model IDs, `provider/model` names, and `*` patterns. A `model` passed to `subagent` or `hc_subagent` must satisfy the profile's restrictions.

Without an explicit model, the [selection code](https://github.com/jwu/pi-agent-profiles/blob/v0.5.0/src/agent-profile.ts#L191-L225) uses the first list entry. If it's a pattern, Pi picks the first available match or reports an error. If you omit both settings, the child Pi chooses.

[![Three scout profiles illustrate explicit model selection, wildcard matching in Pi's model order, and selection by the child.](/public/en/pi-herdr/models.svg)](/public/en/pi-herdr/models.svg)

### Choose tools

List tool names directly, with `*` for patterns, or modify the defaults with `+` and `-` followed by exact names. Choose one syntax per profile. Omit `tools` or leave it empty to keep the defaults.

Why can a scout with only `read`, `grep`, `find`, and `ls` report back? For `hc_subagent`, the extension [adds `hc_agents` and `hc_send`](https://github.com/jwu/pi-agent-profiles/blob/v0.5.0/src/agent-profile.ts#L323-L338) to the list.

[![The first example compares subagent and hc_subagent. The second removes write and edit and adds grep. The third shows the effect of maxDepth.](/public/en/pi-herdr/tools.svg)](/public/en/pi-herdr/tools.svg)

In the last example, [`maxDepth: 0` prevents further delegation](https://github.com/jwu/pi-herdr-agents/blob/v0.13.3/extensions/agent-profiles.ts#L71-L87) even when `tools` includes `hc_subagent`.

## Step into a session from Herdr

In [my Herdr setup](/setup/herdr/), I use **Spaces** to find a project and **Agents** to find sessions waiting for me.

### Why does a finished parent have a yellow dot?

Watch the green dot beside `pi-tasks` turn yellow when its child starts work. Expand the parent to see the spinning ring beside `scout`.

{% include terminal-demo.html folder="herdr" clip="agents" width="1968" height="1420" label="The parent moves to Done. While scout works, the parent has a solid yellow dot and the child has a spinning ring." %}

I use **Priority** to put sessions that need me first. Herdr hides empty groups and lists the others in this order.

- **Needs you** <span aria-hidden="true" style="color:#e06c75;font-weight:700">!</span> A red exclamation mark means the agent needs an answer or approval.
- **Done** <span aria-hidden="true" style="color:#98c379;font-weight:700">●</span> A solid green dot means the agent has replied.
    - **Partial Done** <span aria-hidden="true" style="color:#e5c07b;font-weight:700">●</span> A solid yellow dot means the parent has replied and a child is still working.
- **Unread** <span aria-hidden="true" style="color:#61afef;font-weight:700">●</span> A blue dot means I marked the conversation as unread.
- **Working** <svg class="herdr-working" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.4" stroke-opacity=".24"/><path d="M12 2.6a9.4 9.4 0 0 1 9.4 9.4"/></svg> A spinning yellow ring means the agent is working.
- **Idle** <span aria-hidden="true" style="color:#5c6370;font-weight:700">○</span> A gray outline means the agent is waiting for input.

To see all sessions for one project together, click the clock beside **Agents** and select **Grouped by space**.

### Answer a question or interrupt a child

The agent editing the blog can use `ask_user` from [pi-ask](https://github.com/jwu/pi-ask/tree/fork-v1.0.4) to ask how to sort posts published on the same day. Our scout lacks that tool, so it can send the question to the parent.

When [pi-ask opens the dialog](https://github.com/jwu/pi-ask/blob/fork-v1.0.4/src/ui/controller.ts#L139-L155), Pi reports `blocked` via the `OSC 7501` terminal control sequence. My Herdr sidebar moves the session to **Needs you**. Open it, select an answer, and submit it to resume work. The other terminals keep running.

[![The parent t1 appears under Needs you. Task 2 has an exclamation mark above a dialog about the sort order.](/public/en/pi-herdr/blocked.webp)](/public/en/pi-herdr/blocked.webp)

If a child asks the question, click its row. To keep the child visible, hover over the row and click **Keep as tab**. Click **Send back** at the top right of the pane to hide the tab while the child keeps running. **Close terminal** ends the process.

{% include terminal-demo.html folder="herdr" clip="agent-hover" width="1968" height="1420" label="Copy the scout's address, open it in a tab, send it back to Agents, and close the child terminal." %}

If I press `Esc` in the child, **Herdr Inbox** pauses so another message can't immediately restart it. Submitting new input resumes delivery. The extension [handles a parent's `hc_stop` interrupt separately](https://github.com/jwu/pi-herdr-agents/commit/b6b26a330001c2f4dd676336e926b89af77bef8b) so the parent can send revised instructions right away.

## Track both scouts on one task

Two green dots tell me both scouts replied. I still need to compare the front matter, the templates, and the order on the two pages. In [pi-tasks](https://github.com/jwu/pi-tasks/tree/v0.3.5), that work fits on one row.

[![Task 1 lists both t2 checking front matter and t3 checking the templates.](/public/en/pi-herdr/activities.webp)](/public/en/pi-herdr/activities.webp)

### Link each launch to the task

The parent creates two tasks, **Check posts** and **Adjust blog order**. In the demo, it finishes task 1 before starting task 2. To make that dependency explicit, create task 2 with `blockedBy: [1]`.

In the demo, the parent labels both launches with the ID of task 1. You can also prefix the first message with `[hc-task:1]`. The example below uses the label for `articles` and the prefix for `review`.

```js
hc_subagent({
  name: "articles",
  agent: "scout",
  labels: { "pi-tasks.task-id": "1" },
  task: "Check blog, date, and day_order on both setup posts."
})

hc_subagent({
  name: "review",
  agent: "scout",
  task: "[hc-task:1] Check how the blog and homepage news filter and sort posts."
})
```

`pi-tasks` watches the parent's `hc_subagent` and `hc_renew` results and records both assignments under task 1. Reuse the ID for another review of the same work.

If you missed the ID, ask the parent to call `task` with `action: "list"` to find unassigned dispatches. Use `action: "update"` with `dispatchIds` to attach them. Use `action: "get"` to check who received each assignment and whether the first message arrived.

### Update the task as reports come in

Each child has its own task list. The parent tracks work it assigned and can show both updates on one row.

```js
task({
  action: "update", id: 1, status: "working",
  agentActivity: { t2: "Metadata", t3: "Templates" }
})
```

Each `agentActivity` update replaces the entire set. When `t2` finishes, send only `t3`. When the parent starts checking both reports, send `agentActivity: {}` and set `activeForm` to `Compare page order`.

[![Both children have finished. Task 1 is still working while the parent checks their reports.](/public/en/pi-herdr/verify.webp)](/public/en/pi-herdr/verify.webp)

Press `Ctrl+Shift+T` to toggle the panel above the editor. Enter `/tasks` to see tasks grouped by status.

[![The parent's task list shows both tasks under Done.](/public/en/pi-herdr/list.webp)](/public/en/pi-herdr/list.webp)

| Status | What it means in this example |
| --- | --- |
| `pending` | Task 2 is waiting for task 1. |
| `working` | The scouts are reading files or the parent is checking their reports. |
| `need_you` | I need to choose the order for posts published on the same day. |
| `done` | The parent has verified the result. |

### Flag a decision without stopping other work

Before calling `ask_user`, the parent records the decision on task 2.

```js
task({
  action: "update", id: 2,
  status: "need_you",
  needYou: "How should we sort same-day posts?"
})
```

Herdr's **Needs you** tells me which terminal to open. The **Need you** group in pi-tasks tells me which decision a task needs. When space is tight, the panel gives priority to tasks with an exclamation mark.

The two indicators can appear independently. A child may have an open dialog while the parent's task is still `working`. The parent can also mark a task `need_you` and keep working on unrelated tasks.

Watch the exclamation mark appear on task 2 before the parent moves to **Needs you**. I press `Enter` to select descending `day_order`, check the selection, and press `Enter` again to submit it.

{% include terminal-demo.html folder="en/pi-herdr" clip="tasks" width="1968" height="1420" label="Task 2 asks for a decision before Herdr moves the parent to Needs you. After I submit the sort order, the parent checks both templates and completes the tasks." %}

The parent returns to **Working** and checks both templates before marking task 2 `done`. Both pages sort same-day posts by `day_order` in descending order. The Herdr post has `2` and the Pi post has `1`, so Herdr comes first on both pages.
