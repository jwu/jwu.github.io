---
layout: page
lang: zh-CN
title: 我的 Pi 配置
media_preview: true
blog: true
day_order: 1
date: "2026-12-19"
description: 我开发了 pi-powerline，把模型状态放在输入框周围。再用动画区分思考、干活和工具调用，用面板查看文件改动和任务进度。
---

[Pi](https://pi.dev/) 是个跑在终端里的极简编程 Agent。你可以让它读代码、改文件、跑命令，也可以自己写扩展，给它添工具。

Pi 和 Vim 有很多相似之处：配色可以自己挑，快捷键可以按自己的习惯改。觉得还缺点什么，就找个扩展装上。找不到合心意的，也可以尝试自己写一个。

[![Ghostty 里的 Pi 界面。任务面板下方是输入框，上边框显示模型和项目目录，底栏显示 Git 分支和上下文用量。](/public/pi/overview.webp)](/public/pi/overview.webp)

**我的配置文件**

我的 Pi 配置放在 [`~/.pi/agent/`](https://github.com/jwu/dotfiles/tree/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent) 下。点开下面的相对路径，可以看到我用 [chezmoi](https://www.chezmoi.io/) 管理的源文件。

- [`settings.json`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/create_settings.json.tmpl) 指定默认模型、主题、工具和扩展包。
- [`keybindings.json`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/keybindings.json) 设置快捷键，比如用 `Ctrl+Shift+V` 粘贴图片。
- [`themes/one-dark.json`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/themes/one-dark.json) 定义 One Dark 配色。
- [`mcp.json`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/create_mcp.json) 列出要连接的 MCP 服务器。
- [`APPEND_SYSTEM.md`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/APPEND_SYSTEM.md) 里的文字会追加到系统提示词末尾。
- [`agents/`](https://github.com/jwu/dotfiles/tree/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/agents) 存放各个 Agent 的角色定义和工具权限。
- [`prompts/`](https://github.com/jwu/dotfiles/tree/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/prompts) 里放了 `/commit` 和 `/disk-clean` 两个提示词模板。
- [`skills/`](https://github.com/jwu/dotfiles/tree/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/skills) 里放了写 Neovim 插件时用的 `effective-neovim`。

**我装的扩展包**

我在 `settings.json` 的 `packages` 里列了 11 个扩展包。

- [jwu/pi-powerline](https://github.com/jwu/pi-powerline) 把模型、工作目录、Git 分支和上下文用量放在输入框周围。
- [arpagon/pi-animations](https://github.com/arpagon/pi-animations) 用 [`extensions/pi-tui-animations.json`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/extensions/pi-tui-animations.json) 区分三种运行状态。
- [jwu/pi-filechanges](https://github.com/jwu/pi-filechanges) 显示文件改动。我在 [`extensions/pi-filechanges.json`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/extensions/pi-filechanges.json) 里设置默认收起。
- [jwu/pi-tasks](https://github.com/jwu/pi-tasks) 在输入框上方显示任务和进度。
- [jwu/pi-ask](https://github.com/jwu/pi-ask) 让 Pi 用单选题和多选题向我提问。我在 [`extensions/pi-ask.json`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/extensions/pi-ask.json) 里改按键。
- [jwu/pi-webfetch](https://github.com/jwu/pi-webfetch) 让 Pi 读取网页、GitHub 页面和视频字幕。
- [irfansofyana/pi-stats-ext](https://github.com/irfansofyana/pi-stats-ext) 按项目和时间统计 Token 用量。
- [jwu/pi-media-gen](https://github.com/jwu/pi-media-gen) 生成图片和视频。我在 [`media-gen/config.json`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/private_media-gen/create_private_config.json) 里选模型。
- [jwu/pi-subagents](https://github.com/jwu/pi-subagents) 把一部分工作交给单独的 Agent。
- [jwu/pi-herdr-agents](https://github.com/jwu/pi-herdr-agents) 让子 Agent 在各自的 Herdr 终端里工作，彼此可以发消息。
- [jwu/pi-config](https://github.com/jwu/pi-config) 里有不少小扩展。下面列出其中 10 个。
  - [`read`](https://github.com/jwu/pi-config/blob/v0.5.2/extensions/read.ts)、[`grep-highlight`](https://github.com/jwu/pi-config/blob/v0.5.2/extensions/grep-highlight.ts)、[`fuzzy-at`](https://github.com/jwu/pi-config/blob/v0.5.2/extensions/fuzzy-at.ts) 分别负责文件预览、搜索结果高亮和路径补全。
  - [`terminal-signals`](https://github.com/jwu/pi-config/blob/v0.5.2/extensions/terminal-signals.ts)、[`clipboard-osc52`](https://github.com/jwu/pi-config/blob/v0.5.2/extensions/clipboard-osc52.ts)、[`herdr-split`](https://github.com/jwu/pi-config/blob/v0.5.2/extensions/herdr-split.ts) 分别负责终端状态提示、远程复制和会话分屏。
  - [`custom-agent`](https://github.com/jwu/pi-config/blob/v0.5.2/extensions/custom-agent.ts)、[`thk-lv`](https://github.com/jwu/pi-config/blob/v0.5.2/extensions/thk-lv.ts)、[`debug-system-prompt`](https://github.com/jwu/pi-config/blob/v0.5.2/extensions/debug-system-prompt.ts)、[`tool-call-guard`](https://github.com/jwu/pi-config/blob/v0.5.2/extensions/tool-call-guard.ts) 分别用来加载 Agent、调整思考等级、查看系统提示词和检查工具调用。

## 定制自己的 Pi 界面

我给 Pi 用了和 [Neovim](/wiki/neovim/) 一样的 One Dark 配色。下面是我在 [`~/.pi/agent/settings.json`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/create_settings.json.tmpl) 里配的三项。`tuiMode` 让 Pi 接管整个终端画面，`quietStartup` 收起 Pi 自带的启动标题和资源列表。

```json
{
  "theme": "one-dark",
  "tuiMode": "fullscreen",
  "quietStartup": true
}
```

### 输入框周围的模型信息

用 Agent 工具时，我最关心的是模型的状态。为此，我开发了 [pi-powerline](https://github.com/jwu/pi-powerline)，把这些信息放在输入框周围。

[![pi-powerline 输入框和底栏标注图。上方依次是模型、供应商和工作目录。下方是 Git 分支、上下文用量、缓存命中率、MCP 接入情况和思考等级。图中用量和接入状态为示例数据。](/public/pi/powerline.webp)](/public/pi/powerline.webp)

### 配置模型的实时状态表现，有时也可以很酷炫

我用 [pi-animations](https://github.com/arpagon/pi-animations) 给模型运行时的三个阶段配了不同的动画。看一眼动画，就知道 Pi 正在做什么。

可以看看视频效果：

{% include terminal-demo.html folder="pi" clip="animation" width="1490" height="772" label="按右方向键，从 neural-pulse 切到 glitch-text，再逐个预览到 pipeline" %}

### 改了哪些文件，做完了哪些任务？

输入框上方有两块面板。[pi-filechanges](https://github.com/jwu/pi-filechanges) 显示文件改动，[pi-tasks](https://github.com/jwu/pi-tasks) 显示任务进度。

我把 [`maxfiles` 设为 `0`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/extensions/pi-filechanges.json)，平时只显示一行汇总。想看当前 Agent 用 `edit` 和 `write` 改了哪些文件，按 `Ctrl+Enter` 展开列表，再按一次收起。

[![pi-filechanges 的两种显示状态。左侧收起时只显示一行汇总，修改了 6 个文件，新建了 1 个。右侧按 Ctrl+Enter 展开后，列出全部 7 个文件的路径和增删行数。](/public/pi/filechanges.webp)](/public/pi/filechanges.webp)

任务面板里能看到 Pi 正在做哪一项，还有哪些没开始。按 `Ctrl+Shift+T` 可以收起或展开面板。想看已经做完的任务，输入 `/tasks`。

[![输入 /tasks 后，三项任务按状态分组。第一项已完成，第二项正在检查共用模板，第三项等待预览。](/public/pi/tasks.webp)](/public/pi/tasks.webp)

图里一共有三项任务。两篇文章已经加进博客，Pi 正在检查返回链接，接下来还要预览手机和桌面布局。第一项已经归到上面的 **Done** 分组，下面的面板只剩两项。

### 读文件和搜代码时的工具输出

我在 [pi-config](https://github.com/jwu/pi-config) 里改了 `read` 和 `grep` 的显示方式。下面两组图左边是 Pi 1.10.0 的原版输出，右边是装上扩展后的效果。

拿这个博客的 `public/preview.js` 来说，Pi 读完文件，默认只显示文件路径。我改了 [`read`](https://github.com/jwu/pi-config/blob/v0.5.2/extensions/read.ts)，让它在折叠时也能预览前 10 行代码，保留语法高亮。想接着往下看，按 `Ctrl+O` 就能展开。

[![折叠状态下读取 public/preview.js。左边的 Pi 原版只显示文件路径，右边的改版显示前 10 行高亮代码，并提示还有 199 行。](/public/pi/read.webp)](/public/pi/read.webp)

再看 `grep` 在同一个文件里搜 `function` 的结果。我用 [`grep-highlight`](https://github.com/jwu/pi-config/blob/v0.5.2/extensions/grep-highlight.ts) 把文件路径标成蓝色，行号标成橙色。顺着行号往右看，就是匹配到的那行代码。

[![搜索 function 的 8 条结果。左边的文件名、行号和代码都用灰色，右边的文件名是蓝色，行号是橙色。](/public/pi/grep.webp)](/public/pi/grep.webp)

`grep` 折叠时最多显示 15 行。要看完整的工具输出，按 `Ctrl+O` 展开，再按一次收起。

### 用 fuzzy-at 补全文件路径

我给 Pi 写了个 [`fuzzy-at`](https://github.com/jwu/pi-config/blob/v0.5.2/extensions/fuzzy-at.ts) 扩展。输入 `@` 后，目录名和文件名各打几个字母，就能一起搜。

这个博客里有两个 `terminal.md`。我想找 `setup/` 下的那篇，直接打 `@setupterm` 就行。

[![在同一个仓库里输入 @setupterm，左边的 Pi 原版没有列出候选，右边的 fuzzy-at 匹配到了 setup/terminal.md。](/public/pi/fuzzy-at.webp)](/public/pi/fuzzy-at.webp)

视频里我先输入 `@terminal`，再换成 `@setupterm`。这时只剩一个候选，按 `Tab` 就能补全路径。

{% include terminal-demo.html folder="pi" clip="files" width="1490" height="726" label="输入 @terminal 查看同名文件，按 Esc 收起候选，按 Ctrl+U 清空输入。换成 @setupterm，再按 Tab 补全为 @setup/terminal.md" %}

### 在 Ghostty 和 Herdr 里用 Pi

我在 macOS 上分别用 Ghostty 和 Herdr 跑了一次相同的 Pi 示例任务。看两个窗口的标题栏，就能知道 Pi 什么时候开始干活，什么时候停下来。

{% include terminal-demo.html folder="pi" clip="signals" width="1490" height="650" label="上方 Ghostty 的标题前出现转动的点，下方有蓝色进度条。下方 Herdr 的标签显示黄色圆环。任务结束后，进度条消失，圆环变成绿点。" %}

在 Ghostty 里，[`terminal-signals`](https://github.com/jwu/pi-config/blob/v0.5.2/extensions/terminal-signals.ts) 给标题加了一组转动的点，同时给终端发进度信号。标题下的蓝条来回移动，表示 Pi 还在工作。它走到一半，任务可不一定做完了一半。

Herdr 也收到了标题动画，不过我用的[标签栏](https://github.com/jwu/herdr-sidebar-mods/blob/2fe12d949a443af9715c6823953cdb7346fb55ae/mods/sheet-tabs-mine/main.js#L9-L22)会过滤掉标题开头的符号。视频里转动的[黄色圆环](https://github.com/jwu/herdr-sidebar-mods/blob/2fe12d949a443af9715c6823953cdb7346fb55ae/mods/sheet-tabs-mine/main.js#L235)和完成后的绿点由 Herdr 根据 Agent 状态显示，关掉 `terminal-signals` 也能看到。

在 [Herdr](/setup/herdr/) 里，我还可以用 [`herdr-split`](https://github.com/jwu/pi-config/blob/v0.5.2/extensions/herdr-split.ts) 从当前对话分出一个新会话。等 Pi 把第一条消息写入会话文件，输入 `/split` 在下方分屏，输入 `/vsplit` 在右侧分屏。新窗格里的 Pi 保留分屏前的对话，之后两边可以接着聊不同的问题。

{% include terminal-demo.html folder="pi" clip="herdr-split" width="1490" height="1516" label="在 Herdr 里输入 /split 向下分屏，再在下方输入 /vsplit 向右分屏。两个新会话都保留了最初的对话，右下写开头，左下取标题。" %}

{% comment %}
复录时在 Herdr 的 16 号字终端里加载本机 Pi 配置和扩展，保留会话文件。只在录制副本的 `.pi/settings.json` 中将 `header-info` 设为 `false`，收起启动清单。用本地示例模型提供回复。先发送「我想写一篇 Pi 的文章。」并等 Pi 回复。依次在原窗格输入 `/split`，在下方输入 `/vsplit`，在右下输入「写个开头。」，在左下输入「取个标题。」。每次都按回车确认。
起始画面停留 1.25 秒。命令逐字间隔 0.15 秒，输完停 0.8 秒。追问逐字间隔 0.16 秒，输完停约 0.6 秒。提前 0.45 秒显示回车键，分屏后停 1.8 秒，回复后停 1.7 秒，最后多留 3.4 秒。按每秒 10 帧导出，使用 H.264、CRF 15、yuv420p 和 faststart，取第 8.2 秒的画面作封面。
{% endcomment %}

在 Arch Linux 上，Ghostty 自己也会处理 `Ctrl+Shift+V`，所以我在 [Ghostty 配置](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/ghostty/config.ghostty#L158-L164)里把它让给了 Pi，粘贴文字仍然用 `Ctrl+V`。

```ini
keybind = ctrl+v=paste_from_clipboard
keybind = ctrl+shift+v=unbind
```

反过来，从远端的 Pi 复制一段代码，怎么贴到手边这台电脑上？`pi-config` 里的 `clipboard-osc52` 会把复制的内容通过终端发回来。只要本地终端允许通过 OSC 52 写剪贴板，就能直接粘贴到本地编辑器里。

## 常用扩展

### pi-ask，让 Pi 出选择题

[pi-ask](https://github.com/jwu/pi-ask) 给 Pi 加了一个提问工具 `ask_user`。遇到需要我拿主意的地方，Pi 可以在终端里列出问题和选项，等我答完再继续。

比如改博客列表，文章按日期排还是按标题排？这是单选。标题、日期、摘要要显示哪几项？这就可以多选。要是都不合适，我也可以自己写答案。

Pi 一次最多能问 4 个问题，每个问题占一个标签页。按 `Tab` 切换问题，按空格勾选，按 `n` 给选项加备注。提交前可以在 **Review** 里核对所有答案和备注。

{% include terminal-demo.html folder="pi" clip="ask" width="1490" height="1264" label="Pi 询问文章排序和列表摘要。给「按日期倒序」加备注并选中，按 Tab 切到第二题，选「标题和摘要」，最后核对并提交两道题的答案。" %}

如果 Pi 已经在对话里用文字提了几个问题，输入 `/answer`，就能让它从上一条回复里提取问题，做成选择题。

### pi-webfetch，按网址选择读取方式

把链接贴给 Pi，[pi-webfetch](https://github.com/jwu/pi-webfetch) 会[根据网址选择工具](https://github.com/jwu/pi-webfetch/blob/v3.1.0/extensions/index.ts#L300-L305)。比如 GitHub Issue 用 `gh` 读，YouTube 和哔哩哔哩的视频用 `yt-dlp` 取视频信息和字幕。Pi 只需要调用同一个工具 `webfetch`。

[![pi-webfetch 默认路由图。GitHub 和 Gist 交给 gh，YouTube 和哔哩哔哩视频交给 yt-dlp，X 和 Shadertoy 用 Scrapling 加载。其他链接先发 HTTP 请求，再按响应类型处理图片、网页和文本。](/public/pi/webfetch.svg)](/public/pi/webfetch.svg)

拿这个博客试试。贴[博客首页](https://jwu.github.io/wiki/)的链接，`webfetch` 会用 Defuddle 从 HTML 里提取文章标题和摘要。贴 GitHub 上的[列表模板](https://github.com/jwu/jwu.github.io/blob/4630f504e5d24290a5365ffbedaad7c4437220e5/wiki/index.html#L10-L14)链接，它就用 `gh` 读回源码，Pi 还能从中找到文章的排序规则。

那图片呢？有些图片链接连 `.jpg` 这样的后缀都没有。`webfetch` 会看服务器返回的 [`Content-Type`](https://github.com/jwu/pi-webfetch/blob/v3.1.0/extensions/native.ts#L51-L73)。比如收到 `image/png`，就把图片直接交给能看图的模型。

普通网页要是没提取到正文，或者只拿到一张验证页，`webfetch` 还会[用 Scrapling 重试](https://github.com/jwu/pi-webfetch/blob/v3.1.0/extensions/pipeline.ts#L94-L99)。遇到 `404` 或 `410` 就停下来。

### pi-media-gen，让 Pi 画图、做视频

[pi-media-gen](https://github.com/jwu/pi-media-gen) 给 Pi 加了两个工具。`image_gen` 可以按描述画图，也能修改已有的图片。`video_gen` 可以按描述生成视频，也能用一张图片作首帧。

用哪个模型，走哪个渠道？我在 [`~/.pi/agent/media-gen/config.json`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/private_media-gen/create_private_config.json#L6-L24) 里分两步配。`defaultModels` 给每个工具选默认模型，`defaultProviders` 给同一个模型排好渠道的优先顺序。下面是我的部分配置。

```json
{
  "defaultModels": {
    "image_gen": "gpt-image-2",
    "video_gen": "grok-imagine-video-1.5"
  },
  "defaultProviders": {
    "gpt-image-2": [
      "magpie/openai",
      "magpie/codex",
      "codex",
      "openai"
    ],
    "grok-*": ["magpie/xai", "grok"]
  }
}
```

`image_gen` 和 `video_gen` 按各自模型的 API 规范发起请求，把扩展支持的参数完整地列给 Agent，方便它按需调用。

## 多 Agent 协作扩展

### pi-agent-profiles，子 Agent 的提示词定义与配置规范

我给自己配了一个专门查资料的子 Agent，叫 `scout`。下面是 [`~/.pi/agent/agents/scout.md`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/agents/scout.md#L1-L9) 的前几行。

```markdown
---
name: scout
description: 快速侦察 — 探索文件、查找模式、绘制架构
tools: read, grep, find, ls, webfetch
models: magpie/group/grunt
thinking: off
---

你是一个侦察代理。直接使用提供的工具。行动要快，但不要猜测。优先使用定向搜索和选择性阅读，除非任务明确需要更广泛的覆盖。
```

两行 `---` 之间是配置。主 Agent 通过 `name` 指定要找谁，看 `description` 了解它擅长什么。`models` 和 `thinking` 指定模型和思考等级，`tools` 限定能用的工具。比如 `scout` 只负责查资料，我就没给它改文件的工具。

下面的 Markdown 正文是写给子 Agent 的提示词，默认追加到 Pi 的系统提示词后面。

接下来介绍的两个扩展都用 [pi-agent-profiles](https://github.com/jwu/pi-agent-profiles) 这个库读取角色定义。我把通用的角色放在 `~/.pi/agent/agents/` 下。如果项目的 `.pi/agents/` 下也定义了一个叫 `scout` 的角色，就优先用项目里的那份。

### pi-subagents，阻塞型的子 Agent

假设我有两件事要做。一件是查查「开发环境」里有哪些文章也收录到了博客，另一件是改一下 Pi 这篇文章的摘要。

主 Agent 可以调用 [pi-subagents](https://github.com/jwu/pi-subagents) 提供的 `subagent` 工具，启动一个独立的 Pi 进程，让 `scout` 去查哪些文章设了 `blog: true`。

**等 `scout` 查完退出，`subagent` 才把文章清单返回给主 Agent。** 改摘要用不着这份清单，主 Agent 也得等它回来才能动手。

{% comment %}
两段协作演示均用 Ghostty 64 列、21 行，Pi 1.10.0 加载日常配置，项目副本收起启动清单。用本地演示模型驱动工具调用，项目级 scout 也指定该模型。逐字输入「让 scout 查收录情况，帮我改 Pi 摘要。」停 0.7 秒，提示回车 0.5 秒后送键。让 scout 在 setup 中 grep ^blog: true，主 Agent 用 edit 修改示例文件 wiki/pi.md 的 description。第一段等 subagent 返回，清单停约 2 秒再展示 edit。第二段在独立 Herdr Core 会话中用 hc_subagent 分派，先展示 edit，再切子终端看 grep 和 hc_send，最后回主终端看消息。按实际顺序剪辑，结尾停 2 秒以上。两段均为 1490×1210、10 fps、libx264 CRF 15、yuv420p、静音、faststart。
{% endcomment %}
{% include terminal-demo.html folder="pi" clip="subagents" height="1210" label="pi-subagents 阻塞调用。scout 返回 Arch Linux 和 Terminal 两篇文章后，主 Agent 才开始改摘要。" %}

子 Agent 默认从一段空白对话开始，派活时得交代清楚要查什么。要让它接着前面的讨论做，可以用 `session: "fork"` 从当前会话分出去。

### pi-herdr-agents，无阻塞型的子 Agent

同样两件事，换成 [pi-herdr-agents](https://github.com/jwu/pi-herdr-agents)，就可以同时做。

`hc_subagent` 在 Herdr Core 里给 `scout` 单独开一个终端，启动 Pi。**任务一送达，工具就把子 Agent 的终端地址返回给主 Agent。** `scout` 去查文章，主 Agent 接着改摘要。

查完以后，`scout` 用 `hc_send` 把文章清单发回来。主 Agent 如果正在调用工具，等这次调用结束就能收到消息。如果已经空闲，这条消息会让它接着干活。

{% include terminal-demo.html folder="pi" clip="herdr-agents" height="1210" label="pi-herdr-agents 无阻塞调用。主 Agent 先改好摘要，随后收到 scout 从独立终端发回的文章清单。" %}

我也可以从 [Herdr 侧栏](/setup/herdr/)打开 `scout` 的终端，直接问它「旧文章也查过了吗？」主 Agent 不用停下手里的活，子 Agent 之间也可以直接交换各自查到的结果。

**我觉得，Herdr 搭配 Pi 做无阻塞型子 Agent，才是多 Agent 协作未来的发展方向。**

至于这套工作环境怎么搭，我会另写一篇。
