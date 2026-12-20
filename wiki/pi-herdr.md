---
layout: page
lang: zh-CN
featured: 1
media_preview: true
blog: true
day_order: 1
date: "2026-12-20"
title: Pi + Herdr 多 Agent 工作流设计
description: 我用 Pi 插件 pi-herdr-agents 通过 Herdr Core 在多个 Agent 之间传递消息，在 Herdr 侧栏里查看和管理父子会话。
keywords: Pi Herdr 多 Agent 工作流 pi-herdr-agents pi-agent-profiles pi-ask pi-tasks
---

我的多 Agent 工作流都在 Herdr 里完成。我写的 Pi 插件 [pi-herdr-agents](https://github.com/jwu/pi-herdr-agents/tree/v0.13.3) 通过 Herdr Core 让各个 Agent 互相通信。[Herdr 侧栏插件](/setup/herdr/)则把它们的父子关系和工作状态显示出来，方便我统一管理。

[![左边主会话 t1 旁边是实心黄点，articles 和 review 旁边的圆环还在转。右边的任务面板显示 0/2。](/public/pi-herdr/parent.webp)](/public/pi-herdr/parent.webp)

## Pi + Herdr 是怎么工作的？

[《我的 Pi 配置》](/setup/pi/)和[《我的 Herdr 配置》](/setup/herdr/)都是 12 月 19 日发布的。博客列表和首页新闻里，哪篇排在前面？我在主会话里这样问。

> 让两个 scout 分头查。一个看两篇文章的发布日期和排序字段，另一个看博客列表和首页新闻怎么排序。只读文件，各自把文件名、行号和结论发回来。

{% include terminal-demo.html folder="pi-herdr" clip="dispatch" width="1968" height="1420" label="主会话 t1 依次启动 articles 和 review。两个子终端出现在侧栏，任务面板列出它们各自在查什么。" %}

左边的 **Agents** 里先后出现了 `articles` 和 `review`。右边的 **Tasks** 把两个终端编号 `t2` 和 `t3` 列在同一项任务下。演示用本地模型控制回复内容和时机，三个 Pi 会话都在项目副本里实际运行。

模型调用 `pi-herdr-agents` 提供的 `hc_subagent` 工具，把 `scout` 填进 `agent` 参数。每调用一次，Herdr Core 就开一个终端，在里面启动一个 Pi。

[![主会话里的 pi-herdr-agents 通过 hc run 调用 Herdr Core，分别启动 articles 和 review。Herdr App 可以连接这些终端。](/public/pi-herdr/launch.svg)](/public/pi-herdr/launch.svg)

### 从一次工具调用看子 Agent 怎么启动

下面用类似 JavaScript 的写法表示模型调用的工具和参数。平时我只在 Pi 里输入上面那段话。

```js
hc_subagent({
  agent: "scout",
  name: "articles",
  task: "读 setup/pi.md 和 setup/herdr.md 的页头，回报日期和排序字段。"
})
```

1. 扩展在主会话的工作目录里查找 `scout` 的定义，选好模型、思考等级和工具，把角色提示词交给子 Pi。
2. 扩展执行 `hc run`，用 `--parent` 指定父终端，用 `--cwd` 指定工作目录。Herdr Core 返回新终端的地址。
3. 扩展等子 Pi 准备好，用 `hc send` 把第一条任务送进输入框并提交。返回结果里的 `first_message.sent` 表示投递是否成功，`first_message.started` 表示有没有观察到新一轮对话开始。
4. 扩展投递完任务就返回。主 Agent 可以接着派第二项工作。第二次仍然用 `agent: "scout"`，把 `name` 换成 `review`，让它读 `wiki/index.html` 和 `index.html`。

`agent` 选角色，`name` 给这次启动的终端取名。两个 `scout` 各有自己的对话记录，默认却在同一个目录里工作。如果让它们同时改 `index.html`，一个就有可能覆盖另一个的改动。这次我让它们都只读文件。

第二次调用返回后，左边 **Spaces** 下面多了一个 `review`。右边返回的 `address` 是 `t3`，`parent` 是 `t1`。

[![Spaces 下的 review 编号为 t3，和右边 hc_subagent 返回的 address 一致。](/public/pi-herdr/launch.webp)](/public/pi-herdr/launch.webp)

子 Agent 默认在后台运行，`tab` 的值是 `hidden`。如果主终端已经在 Herdr 的工作区里，想把两个子 Agent 放在一起看，两次调用都传 `tab: "shared"`。第一个会新开标签页，第二个会找到已有的子终端标签页，和它共用。想让每个子 Agent 各占一页就用 `new`，想放在主会话这一页就用 `self`。

### pi-herdr-agents 的 8 个通信工具

我给 Pi 加了 [8 个工具](https://github.com/jwu/pi-herdr-agents/blob/v0.13.3/extensions/hc-tools.ts)。模型调用工具时，扩展通过 [HcClient](https://github.com/jwu/pi-herdr-agents/blob/v0.13.3/extensions/hc-client.ts#L68-L103) 执行 `hc` 命令，读取 `--json` 返回的结果。拿刚才的两个 `scout` 来看，启动、查进度和发消息分别要做下面这些事。

| Pi 工具 | 扩展在背后做了什么 |
| --- | --- |
| <code class="pi-tool">hc_subagent</code> | 用 `hc run --bg` 启动子 Pi，指定父终端和工作目录。用 `hc wait` 和 `hc get` 确认它能接收输入，再用 `hc send` 提交第一条任务。 |
| <code class="pi-tool">hc_agents</code> | 用 `hc get` 查当前终端，用 `hc ls --all --label` 找出带有扩展标签的终端。根据 `parent` 分出父、子和兄弟会话。主会话还能看到其他独立主会话。 |
| <code class="pi-tool">hc_ls</code> | 用 `hc ls` 列出 Core 管理的终端，包括普通 Shell。要看已经结束的终端，就加上 `--all`。 |
| <code class="pi-tool">hc_send</code> | 用 `hc get` 查收件方的邮箱路径。同一台机器上直接写入消息文件，跨机器时用 `hc file write --on` 把文件写到对方的机器上。 |
| <code class="pi-tool">hc_read</code> | 用 `hc get` 查 Pi 的会话文件路径，再用 `hc file read` 读取最近的对话。想看当前屏幕，或者默认模式下读不到对话时，改用 `hc read --lines 0`。 |

比如我想知道 `articles` 在忙什么，可以让主 Agent 调用 `hc_agents`，也可以在旁边的 Shell 里自己查。

```sh
hc ls --table
hc get --json t2 | jq '{address,parent,state,status}'
```

[![Shell 里 hc ls 列出 t1、t2 和 t3 的父子关系。hc get 显示 t2 的父终端是 t1，状态是 working。](/public/pi-herdr/cli.webp)](/public/pi-herdr/cli.webp)

图里 `t2` 的 `parent` 是 `t1`，和左边的缩进关系一致。`state` 是 `live`，说明子 Pi 进程还在。`status.state` 是 `working`，说明它正在干活。等它答完，后者变成 `done`，我还可以在原来的终端里追问。

剩下 3 个工具由主 Agent 用来管理自己启动的子终端。

| Pi 工具 | 扩展在背后做了什么 |
| --- | --- |
| <code class="pi-tool">hc_renew</code> | 用 `hc keys` 输入 `/new` 并按回车。用 `hc get` 确认 Pi 的会话标识已经改变，再用 `hc send` 提交新任务。终端地址保持不变。 |
| <code class="pi-tool">hc_stop</code> | 要打断当前这轮工作，用 `hc interrupt`。要结束子 Pi 进程，用 `hc kill`。 |
| <code class="pi-tool">hc_rm</code> | 先用 `hc get` 检查进程。如果还在运行，就用 `hc kill` 结束它，确认退出后再用 `hc rm` 删除终端记录。 |

这里有两个名字特别容易看错。启动子 Agent 时，`hc send` 把第一条任务直接送进 Pi 的输入框。之后 Agent 之间互发消息，用的是扩展提供的 `hc_send`，消息会先进入收件箱。

### 在自己的项目里试试

我用的是 Pi 1.10.0。装好 [Pi](/setup/pi/) 和 [Herdr](/setup/herdr/)，给 Pi 配好模型后，在项目根目录运行下面的命令。后两节用到的任务列表和选择题也一起装上。

```sh
pi install npm:@johnnywu/pi-herdr-agents
pi install npm:@johnnywu/pi-tasks
pi install npm:@johnnywu/pi-ask
hc run --bg --name pi-lead -- "$(command -v pi)"
hc attach pi-lead
```

如果主会话还在运行，重新接入时只要执行最后一条命令。平时我直接在 Herdr App 的终端里启动 `pi`。如果模型找不到 `hc_subagent`，先在启动 Pi 的终端里运行 `echo "$HC_TERMINAL_ID"`。扩展靠这个环境变量知道自己在哪个终端里。

我在同一工作区里新开了一个 **Shell** 标签页。这里查到的终端编号是 `t4`。`hc ls` 里有它，左边的 **Agents** 里只有运行 Pi 的会话。

[![在 Herdr 的 Shell 标签页里查 Pi 和 Core 版本。当前 Shell 是 t4，左边还有三个 Pi 会话。](/public/pi-herdr/install.webp)](/public/pi-herdr/install.webp)

## pi-herdr-agents 怎么通信？

{% include terminal-demo.html folder="pi-herdr" clip="mail" width="1968" height="1420" label="coder 写完第一版后请求审查。review 指出排序方向相反，coder 补上 reverse 请求复审。review 向父 Agent 汇报通过，父 Agent 核对后依次关闭两个子 Agent。" %}

这次我在项目副本里去掉了博客列表的同日排序，让 `coder`（`t2`）补上，`review`（`t3`）对照首页审查。演示用本地模型预设了消息和回复。看左边 **Agents** 里的箭头，前三条消息都在两个子 Agent 之间传，第四条才发给父 Agent（`t1`）。

整个流程如下图。

[![两轮审查中，coder 和 review 指定对方的地址收发消息。复审通过后，review 省略 target 向父 Agent 汇报。父 Agent 核对模板后依次关闭 t2 和 t3。](/public/pi-herdr/hc-send.svg)](/public/pi-herdr/hc-send.svg)

### 通信之前先要知道对方，通过 hc_agents 来找到彼此

同一个 `review`（`t3`），父 Agent 在 `children` 里找，`coder` 在 `siblings` 里找。它们调用的都是 `hc_agents()`。**谁调用，谁就是返回结果里的 `self`。**

我在视频里的三个终端旁边加了一组假设的会话。另一个主 Agent（`t4`）启动了自己的子 Agent（`t5`）。下图每行代表一次调用，只保留各个终端的 `address`，方便横向比较。

[![t1 和 t4 在 peers 里看到彼此。t1 的 children 是 t2 和 t3，两个子会话在 siblings 里看到对方。t4 的 children 只有 t5，t5 只能看到自己和 t4。](/public/pi-herdr/hc-agents.svg)](/public/pi-herdr/hc-agents.svg)

`hc_agents` 先用 `hc get` 查自己的地址和 `parent`，再用 `hc ls --all --label` 找出带有扩展标签的终端，按[终端之间的关系](https://github.com/jwu/pi-herdr-agents/blob/v0.13.3/extensions/hc-client.ts#L135-L158)分组。

- **父子关系**。从 `t2` 往上查，`parent` 是 `t1`。从 `t1` 往下查，`children` 只列出直接由它启动的 `t2` 和 `t3`。
- **兄弟会话**。`t2` 和 `t3` 的 `parent` 都是 `t1`。`siblings` 排除自己，所以它们各自只看到对方。
- **独立主会话**。只有主会话才会查 `peers`。`t1` 能找到 `t4`，看不到 `t4` 启动的 `t5`。即使 `t4` 在另一台机器上，只要 Herdr Core 已经连接那台机器，对方也运行着这个扩展，它就能出现在 `peers` 里。

### hc_send 工具的底层工作原理

我给每个运行 `pi-herdr-agents` 的 Pi 终端建了一个[收件箱](https://github.com/jwu/pi-herdr-agents/blob/v0.13.3/extensions/hc-mailbox.ts)。`hc_send` 把消息写成文件，收件方的扩展再把它送进 Pi 会话。整个过程都不用碰输入框。

**为什么不用 `hc send` 传消息？**

`hc send` 会把文字粘贴到目标终端，再按回车。刚启动的子 Pi 正等着接任务，所以 `hc_subagent` 仍然用它发送第一条任务。

但我随时可以切进 `review` 的终端。假如我写了一半还没提交，`hc send` 得等我处理完草稿。要是 Pi 正在等我回答一个选择题，强制发送还可能替我按下回车。

我希望 `coder` 发完审查请求就能结束这一轮。我可以继续写草稿，`review` 也能收到请求。于是我把后续通信[改成了收件箱投递](https://github.com/jwu/pi-herdr-agents/commit/68853e5)。

**一条审查请求怎么写进收件箱？**

以视频里 `coder`（`t2`）发给 `review`（`t3`）的第一条消息为例。

```js
hc_send({ target: "t3", message: "博客已按 day_order 排序，请审查。" })
```

1. **公布收件箱地址**。`t3` 启动时，扩展在 `~/.pi/herdr-inbox/` 下按 Herdr Core ID、终端编号和创建时间建目录，把路径写进终端标签 `pi-herdr-agents.inbox-path`。
2. **查找收件箱**。`t2` 的扩展用 `hc get t3` 读取标签，核对路径里的 Core ID、终端编号和创建时间。就算以后另一个终端也叫 `t3`，两者的收件箱也能区分开。
3. **写入消息**。每条消息占一个 JSON 文件，里面有消息 ID、发件人、发送时间和正文。同机发送时，扩展用 [`writeFile` 写临时文件，再用 `rename` 改名](https://github.com/jwu/pi-herdr-agents/blob/v0.13.3/extensions/hc-mailbox.ts#L129-L138)。文件名由时间戳和消息 ID 组成，写完后去掉末尾的 `.tmp`。收件方只读改名后的文件，避免读到半条消息。跨机器时，扩展用 `hc file write --on` 把文件写到对方机器上。

文件写成功后，`coder` 就拿到了这次调用的返回值。

```json
{
  "target": "t3",
  "queued": true,
  "id": "d9eadaf3-0f93-477f-9a16-709d3fb93877"
}
```

**`queued: true` 只表示消息已经写进收件箱。** 这时切到 `review`，输入框上方的 **Herdr Inbox (1)** 显示 `pending`，这条请求还在排队。

[![review 的输入框上方显示 Herdr Inbox (1) 和 pending，初审请求正在排队。](/public/pi-herdr/inbox.webp)](/public/pi-herdr/inbox.webp)

**收件方什么时候处理消息？**

扩展监听收件箱目录的变化，每隔 2 秒也会扫描一次，防止漏掉文件通知。每次扫描先用 `readdir` 列出消息文件。目录为空就直接返回，有消息才按文件名排序，用 `readFile` 读取还没写进会话的消息。Pi 优先处理我已经提交的输入，再根据当前状态决定何时接收消息。

| Pi 的状态 | 收件方怎么处理 |
| --- | --- |
| 正在调用工具 | 等工具返回，在下一轮开始前按顺序把消息追加到会话里。 |
| 空闲 | 调用 `pi.sendMessage`，传入 `triggerTurn: true`，让消息启动新一轮工作。 |
| 正等我回答问题 | 显示 `blocked`，等对话框关闭后再投递。 |
| 我按了 `Esc` 中断工作 | 显示 `paused`，等我提交新输入或切换会话后再恢复。 |

扩展确认消息 ID 已经记入 Pi 会话后，才删除对应的文件。视频最后，`review` 发回复审结论，父 Agent 的对话里出现了 `[hc-message] from t3`，侧栏也从 **Done** 切回 **Working**。

[![父 Agent 收到 t3 的复审结论，侧栏显示父 Agent 正在工作，两个子 Agent 都已空闲。](/public/pi-herdr/report.webp)](/public/pi-herdr/report.webp)

**每条消息都会写入 SSD 吗？**

我用上面的初审请求在临时目录里测了 10 次。正文用 UTF-8 编码占 44 字节，加上发件人、时间戳等字段，每个 JSON 文件占 181 到 182 字节。这是文件大小，光凭这个数字算不出 SSD 的实际写入量。

我这台 Mac 的收件箱在 APFS 数据卷上。发送和接收都会产生文件 I/O。刚写完的消息，收件方可能直接从系统缓存里读到。扩展也没有为每条消息调用 `fsync` 强制刷盘，系统可以合并写入。即使消息很快就被删掉，创建、改名和删除文件仍会更新目录等元数据，不能保证全程只用内存。

内存里的 `inFlight` 只记录哪些消息正在投递，防止扩展重复提交。收件箱空着时，定时扫描只查目录，不会每隔 2 秒重写文件。要是对话框一直开着，排队的消息可能被[反复读取](https://github.com/jwu/pi-herdr-agents/blob/v0.13.3/extensions/hc-mailbox.ts#L502-L528)。我保留这些文件，是为了让消息能跟着终端走。哪怕我在投递前执行了 `/reload`，重新加载的扩展还能接着处理它们。

### 没收到回报，先看哪里？

子 Agent 遇到需要人回答的对话框，或者重试后仍然报错，扩展会通知主 Agent。还有一种通知叫 `silent_done`，表示子 Agent 这一轮正常结束了，却没成功给父会话发回消息。

这时我会让主 Agent 用 `hc_read` 看看。默认先从 Pi 的会话文件里读最近的对话，读不到时再看屏幕。想知道选择框里有哪些选项，可以直接指定 `source: "screen"`。扩展会调用 `hc read`，取终端当前显示的文字。

回到前面两个 `scout` 查排序的例子，我也可以在 Shell 里直接查。图里用 `hc read t3 --lines 0` 读当前屏幕，再用 `rg` 找出带 `day_order` 或「已核对」的行。

[![在 Shell 里读取 t3 的屏幕，筛选出 day_order 和最后的核对结果。](/public/pi-herdr/screen.webp)](/public/pi-herdr/screen.webp)

### 追问、换任务，还是关掉终端？

| 接下来想做什么 | 工具和实际操作 |
| --- | --- |
| 让 `review` 接着核对首页 | `hc_send` 把要求送到原会话，保留前文。 |
| 停下这一轮，等我补充条件 | `hc_stop` 选 `interrupt`，扩展调用 `hc interrupt`。 |
| 让同一个 `scout` 从头审一遍改动 | `hc_renew` 用 `hc keys` 输入 `/new`，确认会话标识变了再投递新任务。 |
| 结束子 Pi，留下终端记录 | `hc_stop` 选 `kill`，扩展调用 `hc kill`。 |
| 连终端记录一起移除 | `hc_rm` 先结束仍在运行的程序，再调用 `hc rm`。 |

`hc_renew` 只用在空闲或已经回答完的直接子会话上。终端地址、角色和模型都保留，旧对话不会带过来。收件箱里还没送达的消息会退回给调用方，列在 `returned_messages` 里。要换模型或角色，就另开一个终端。

这是演示结束后我单独关掉 `review` 的结果。左边只剩 `articles`。右边还能通过 `hc get t3` 查到 `review` 的记录，状态已经变成了 `finished`。

[![结束 review 后，侧栏里只剩 articles。右边 hc get 显示 t2 仍然是 live，t3 已经是 finished。](/public/pi-herdr/lifecycle.webp)](/public/pi-herdr/lifecycle.webp)

## 子 Agent 的定义文件怎么写？

`pi-subagents` 和 `pi-herdr-agents` 都要读角色文件。我把这部分代码抽出来，放在 [pi-agent-profiles](https://github.com/jwu/pi-agent-profiles/tree/v0.5.0) 里。现在我用 `pi --agent` 通过 `pi-config` 选择主会话的角色，也能用同一份定义。

### 给博客项目写一个 scout

我把[平时用的 scout](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/agents/scout.md) 放在 `~/.pi/agent/agents/`。想让它在博客项目里只查本地文件，可以在项目里新建 `.pi/agents/scout.md`。

```markdown
---
name: scout
description: 查文章页头和页面模板，核对博客收录与排序规则
models: magpie/deepseek/deepseek-flash
thinking: off
thinkingLevels: off, low
tools: read, grep, find, ls
maxDepth: 0
---

只读本地文件。查文章时，列出相关的页头字段和值。
查模板时，指出哪一行筛选文章，哪一行决定顺序。
把文件路径、行号和结论用 hc_send 发回主会话。
```

`magpie/deepseek/deepseek-flash` 是我这里的 DeepSeek Flash 模型 ID。照着试时，用 `pi --list-models` 查你配好的模型，换掉这一行，或者先删掉 `models`。

录制时，我把模型换成了 `local-demo/demo`。看右边的 `name`，再对照左边两个子终端的名字。

[![右边显示项目里的 scout.md，左边的 articles 和 review 共用这份角色定义。](/public/pi-herdr/profile.webp)](/public/pi-herdr/profile.webp)

[角色加载器](https://github.com/jwu/pi-agent-profiles/blob/v0.5.0/src/agent-profile.ts#L351-L383) 先读全局目录，再读项目目录。它按 `name` 认角色，项目里的同名定义会覆盖全局定义。同一个目录里有重名时，按文件名排序，取第一份有效的定义。

两行 `---` 之间每行写一个 `字段名: 值`。列表用英文逗号分开，写在一行里。解析器会跳过空行和整行 `#` 注释。列表不能写成多行 YAML。字段名区分大小写，写错了会收到警告，加载器会跳过这份定义。

第二行 `---` 后面的正文才是交给 `scout` 的提示词。默认的 `systemPrompt: append` 会把它追加到 Pi 的系统提示词后面。用 `replace` 可以替换基础提示词，保留项目上下文。用 `replace-all` 连项目上下文也会去掉。

第一份任务发给 `articles`。把它单独打开为标签页，可以看到它先读了 Pi 的页头，又读了 Herdr 的页头。

[![选中 articles 标签页，Pi 正在读 setup/herdr.md 的页头，day_order 是 2。](/public/pi-herdr/articles.webp)](/public/pi-herdr/articles.webp)

### subagent 如何选择模型

角色文件用 `models` 列出允许使用的模型，多个模型用英文逗号分隔。可以写模型 ID、带服务商前缀的 `provider/model`，也可以用 `*` 匹配多个模型。

调用 `subagent` 或 `hc_subagent` 时，用 `model` 指定这次要用的模型。下图给 `scout` 换了 3 种配置。先看蓝底的角色定义，再从左到右看每次调用的参数和[选择结果](https://github.com/jwu/pi-agent-profiles/blob/v0.5.0/src/agent-profile.ts#L191-L225)。

[![调用时指定的 model 必须符合角色的限制。未指定时，取 models 第一项，遇到通配符就按 Pi 可用模型的顺序选第一个匹配项，匹配不到就报错。两者都没设置时由子 Pi 自己选择。](/public/pi-herdr/models.svg)](/public/pi-herdr/models.svg)

### subagent 如何选择工具

角色文件里的 `tools` 有两种写法。直接列出工具名时，可以用 `*` 匹配多个工具。要在默认工具上增减，就用 `+` 或 `-` 加完整的工具名。两种写法不能混用。省略 `tools` 或留空时，子 Pi 沿用默认工具。

同一份 `scout` 定义，用 `subagent` 和 `hc_subagent` 启动，能用的工具有什么不同？看第一组，`pi-herdr-agents` 给清单[补上了两个通信工具](https://github.com/jwu/pi-agent-profiles/blob/v0.5.0/src/agent-profile.ts#L323-L338)，所以 `scout` 能找到同伴，也能发回结果。

[![第一组比较两种调用方式下的只读工具和通信工具。第二组从默认工具里移除 write 和 edit，再加上 grep。第三组显示 maxDepth 为 0 时不能继续调用 hc_subagent。](/public/pi-herdr/tools.svg)](/public/pi-herdr/tools.svg)

第三组里，`tools` 明明写了 `hc_subagent`，为什么最后一行没有它？因为 `maxDepth: 0` [禁止这个角色继续派发任务](https://github.com/jwu/pi-herdr-agents/blob/v0.13.3/extensions/agent-profiles.ts#L71-L87)。

## 我（人类）如何通过 Herdr 参与 Agent 的工作？

我在[《我的 Herdr 配置》](/setup/herdr/)里介绍过自己改的侧栏。平时同时开着几个项目，我在 **Spaces** 里找项目，在 **Agents** 里找等我回答的会话。

### 主 Agent 说完了，怎么还有个黄点？

看下面这段演示。主会话 `pi-tasks` 回答完，旁边出现一个绿点。等子 Agent `scout` 开始工作，主会话的绿点变成了实心黄点。展开以后，能看到 `scout` 旁边还有个转动的圆环。

{% include terminal-demo.html folder="herdr" clip="agents" width="1968" height="1420" label="主会话回答后移到 Done。子 Agent 工作时主会话显示实心黄点，子 Agent 旁边的黄色圆环还在转。" %}

我平时用 **Priority**，把需要我处理的对话排在前面。列表从上到下分成五组，空的分组会自动隐藏。

- **Needs you**：<span aria-hidden="true" style="color:#e06c75;font-weight:700">!</span> 红色感叹号，Agent 有问题要问我，或是有操作需要我确认。
- **Done**：<span aria-hidden="true" style="color:#98c379;font-weight:700">●</span> 绿色实心点，Agent 已经给了答复。
    - **Partial Done**：<span aria-hidden="true" style="color:#e5c07b;font-weight:700">●</span> 黄色实心点，主 Agent 已经给了答复，还有子 Agent 在工作。
- **Unread**：<span aria-hidden="true" style="color:#61afef;font-weight:700">●</span> 蓝色实心点，表示我手动标成未读的对话。
- **Working**：<svg class="herdr-working" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.4" stroke-opacity=".24"/><path d="M12 2.6a9.4 9.4 0 0 1 9.4 9.4"/></svg> 黄色圆环一直在转，Agent 还在工作。
- **Idle**：<span aria-hidden="true" style="color:#5c6370;font-weight:700">○</span> 灰色空心圈，Agent 在等下一条消息。

如果我想看看同一个项目里的几个 Pi 都在做什么，就点 **Agents** 右边的时钟，选 **Grouped by space**。这样，即使一个已经做完，另一个还在跑，它们也会排在同一个工作区下面。

### Needs you，Agent 们需要我审核，答疑，确认

假设我要重新定博客的排序规则，负责改列表的 Pi 可以用 [pi-ask](https://github.com/jwu/pi-ask/tree/fork-v1.0.4) 提供的 `ask_user` 问我「同一天的文章怎么排？」查资料的 `scout` 没有这个工具，它可以把疑问发回主会话，让主 Agent 问我。

在我用的 Herdr App 里，[pi-ask 打开选择框时](https://github.com/jwu/pi-ask/blob/fork-v1.0.4/src/ui/controller.ts#L139-L155)，Pi 通过终端控制序列 `OSC 7501` 报告 `blocked` 状态。侧栏把这个会话放到 **Needs you** 里。点进去，选好答案并提交，原来的 Pi 就能接着做。其他终端里的 Agent 在这期间照常运行。

[![左边 Needs you 里是主会话 t1。右边第 2 项任务出现感叹号，下面打开了同日文章的排序选择框。](/public/pi-herdr/blocked.webp)](/public/pi-herdr/blocked.webp)

如果问题出在子会话里，我可以直接点开它。想把它留在旁边对照，就把鼠标移到子 Agent 那一行，点 **Keep as tab**。看完点窗格右上角的 **Send back**，标签页收起来，子 Agent 还在跑。点 **Close terminal** 才会结束它。

{% include terminal-demo.html folder="herdr" clip="agent-hover" width="1968" height="1420" label="复制 scout 的终端地址，把它单独打开为标签页，再收回到 Agents，最后关闭子终端。" %}

有时我进子会话是为了让它先停下来。我按 `Esc` 后，**Herdr Inbox** 会显示收件箱已暂停。这样刚停下来的 Pi 不会因为另一条消息又开始工作。等我在这个会话里发出下一条消息，收件箱才恢复投递。主 Agent 用 `hc_stop` 中断子任务时，[扩展会区分这两种操作](https://github.com/jwu/pi-herdr-agents/commit/b6b26a330001c2f4dd676336e926b89af77bef8b)，方便主 Agent 紧接着发去新的要求。

## 用 pi-tasks 看父子 Agent 做到哪一步了

两个 `scout` 旁边的点都绿了，博客和首页的顺序就一致了吗？我还得把它们查到的字段、模板和页面上的实际顺序对一遍。这件事在 [pi-tasks](https://github.com/jwu/pi-tasks/tree/v0.3.5) 里只占一行。

### pi-task 能够自动把多个 Agent 处理同一个 Task 汇集到一行播报

先看第 1 项「核对收录条件」。左边有两个子 Agent，右边只有一行任务。括号里的 `t2` 在查文章页头，`t3` 在查列表模板。

[![两个子终端的地址分别是 t2 和 t3，右边第 1 项任务同时列出它们的工作。](/public/pi-herdr/activities.webp)](/public/pi-herdr/activities.webp)

我让主 Agent 建两项任务。第 1 项「核对收录条件」，查清哪些文章会出现在两个页面上。第 2 项「调整博客列表」，等第 1 项查完，再决定同日文章的顺序。创建第 2 项时，用 `blockedBy: [1]` 记下这个依赖。

假设第 1 项的编号是 `1`，主 Agent 派发时可以这样写。

```js
hc_subagent({
  name: "articles",
  agent: "scout",
  labels: { "pi-tasks.task-id": "1" },
  task: "核对两篇配置文章的 blog、date 和 day_order。"
})

hc_subagent({
  name: "review",
  agent: "scout",
  task: "[hc-task:1] 查博客列表和首页新闻的筛选与排序条件。"
})
```

这里特意用了两种写法。第一种给终端加标签，第二种把任务编号写在指令开头。`pi-tasks` 观察主会话里 `hc_subagent` 和 `hc_renew` 的返回结果，把两次派发都记到第 1 项下面。再找人复查一次，仍然可以沿用这个编号。

如果派发时漏写了编号，让主 Agent 用 `task list` 查找还没归到任务里的派发记录，再用 `task update` 的 `dispatchIds` 补上。要核对每次派给了谁、第一条消息有没有送到，用 `task get` 看详情。这里说的 `list`、`update` 和 `get` 都是 `task` 工具的 `action` 参数。

### pi-task 按 Task 汇总多个 Agent 的完成情况，更新进度

子会话各有自己的任务列表。主会话记录的是它派出去的工作。收到两份进度后，主 Agent 可以把正在做的事写到同一行。

```js
task({
  action: "update", id: 1, status: "working",
  agentActivity: { t2: "查文章页头", t3: "查列表模板" }
})
```

`agentActivity` 每次都会替换整组说明。`t2` 查完以后，只传还在工作的 `t3`。轮到主 Agent 核对两份回报时，传 `agentActivity: {}` 清空子 Agent 的进度，再用 `activeForm` 写上「核对两个页面的顺序」。

[![左边两个子 Agent 都已完成，右边第 1 项仍在进行，当前步骤变成核对两份回报。](/public/pi-herdr/verify.webp)](/public/pi-herdr/verify.webp)

我在输入框上方看当前进度。按 `Ctrl+Shift+T` 可以收起或展开面板，输入 `/tasks` 可以按状态查看任务。

[![在主会话输入 /tasks 后，两项已完成任务都列在 Done 下面。](/public/pi-herdr/list.webp)](/public/pi-herdr/list.webp)

| 任务状态 | 在这个例子里表示什么 |
| --- | --- |
| `pending` | 第 2 项还在等第 1 项的调查结果。 |
| `working` | 两个子 Agent 分头查文件，或者主 Agent 正在核对回报。 |
| `need_you` | 需要我决定同日文章的顺序。 |
| `done` | 主 Agent 已经核对过这项工作的结果。 |

### pi-task 还能将哪些需要你审核，确认，回答的任务标记出来，即使任务不是 Blocked 状态。

主 Agent 要问我排序问题时，先在任务上写下需要我决定的事，再调用 `ask_user`。

```js
task({
  action: "update", id: 2,
  status: "need_you",
  needYou: "同一天的文章怎么排？"
})
```

Herdr 的 **Needs you** 告诉我该点开哪个终端。pi-tasks 的 **Need you** 告诉我哪项工作在等什么决定。面板空间不够时，带感叹号的任务会优先显示。

这两个状态可以分开出现。比如子 Agent 遇到一个确认框，Herdr 已经显示 **Needs you**，主会话的任务仍然可能是 `working`。反过来，主 Agent 也可以先把一项任务标成 `need_you`，继续做其他不依赖这个决定的事。

看视频里两个感叹号出现的先后顺序。先是右边第 2 项任务，随后才是左边的主会话。第一次按 `Enter` 选中「按 `day_order` 倒序」，核对后再按一次 `Enter` 提交。

{% include terminal-demo.html folder="pi-herdr" clip="tasks" width="1968" height="1420" label="任务面板先标出等待决定的第 2 项，Herdr 随后把主会话移到 Needs you。选中并提交排序方案后，主会话核对模板，完成两项任务。" %}

提交答案后，主会话回到 **Working**。它查了两个模板的排序代码，核对过结果，才把第 2 项改成 `done`。

## 结语

搭建这套多 Agent 协作方案，就像搭积木一样。我先从单个 Agent 入手，在[《我的 Pi 配置》](/setup/pi/)里介绍了我怎么扩展 Pi 的能力，让它能做更多事，也让我能看清它在做什么。接着，我用 Herdr Core 管理终端，又像[《我的 Herdr 配置》](/setup/herdr/)里写的那样，改了侧栏和标签页，方便我同时跟进多个 Agent。最后，我用 `pi-herdr-agents` 把 Pi 和 Herdr Core 串起来，让各个 Agent 能找到彼此、互发消息。这就有了我现在的工作流。

AI 模型和基础设施还在持续发展，我觉得还有很多值得探索的方向。

{% comment %}
本篇实录参照 setup/herdr.md 的 agents、agent-hover 和 public/terminal/demo/complete.mp4。复用的两段 Herdr 界面操作见原文复录说明。其余均在独立 HC_SESSION、HERDR_APP_HOME 和项目副本里录制。Herdr App 0.1.21，Core 0.1.23，main-mine、One Half Dark、FiraMono Nerd Font 16、缩放 1.2、侧栏 layout.resize 248。主窗口 984×710，herdr-app shot 导出 1968×1420。Pi 1.10.0，pi-herdr-agents 0.13.3、pi-tasks 0.3.5、pi-ask 1.0.4。复制 setup/pi.md、setup/herdr.md、wiki/index.html、index.html，按正文定义 scout，模型替换为项目离线演示模型 local-demo/demo。模型按预设次序返回工具调用及回复，实际创建任务、启动子 Pi、读取文件、发送消息和展示问答。mail 另用 coder 和 review 两个角色，先从副本 wiki/index.html 第 13 行去掉 sort 和 reverse。coder 分两次用 edit 加回 sort 和 reverse，每次都发给 t3 审查。review 初审回复 t2，复审通过后省略 target 汇报给 t1。父 Agent 读两个模板，依次调用 hc_rm 关闭 t2 和 t3。两个子 Agent 每次发完消息都结束当前轮次。录制脚本在 agent_settled 后检查 ctx.isIdle()，确认仍为空闲才用 OSC 7501 报告 idle。inbox 和 report 取自同次录制。hc-agents.svg 里的 t4 和 t5 是用来说明 peers 的假设会话。
每秒采集 30 帧。dispatch 共 17 秒，起始时已建两项任务。第 55、198 帧让 t1 通过 hc_subagent 启动 articles 和 review，均用标签关联任务 1。第 342 帧更新 agentActivity，第 410 帧回复。mail 共 55 秒，用 agent.focus 在第 219、535、876、1202 帧切换到 t3、t2、t3、t1。按侧栏实际切换位置添加鼠标和点击波纹。四次 hc_send 用箭头和圆点标出收发方向。tasks 共 23 秒，第 72、132、205 帧让 t1 完成第 1 项、写第 2 项的 needYou、调用 ask_user。第 349、448 帧用 hc keys t1 enter 选中和提交。第 469、528、603 帧恢复 working、查两个模板、完成任务并回复。用 /tasks 查看列表，截图后结束 t3 比较 live 和 finished。其余截图取自对应操作或同一工作区的 Shell。
三段都用 libx264 -crf 16 -r 30 -g 60 -pix_fmt yuv420p -movflags +faststart，无音轨。后期加线框，回车键提示提前约 0.47 秒，封面分别取第 384、182、283 帧。
{% endcomment %}
