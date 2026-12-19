---
layout: page
lang: zh-CN
title: 我的 Herdr 配置
media_preview: true
blog: true
day_order: 2
date: "2026-12-19"
description: 我用 Herdr 管理多台机器上的终端和编程 Agent，还给它写了一组界面插件，按项目找终端，按状态找 Agent。
---

[Herdr](https://herdr.dev/) 是一个用来管理终端和编程 Agent 的桌面应用。几个项目同时开着，每个项目里又跑着好几个 Agent，光看一排终端标签，很难知道哪个 Agent 在等我回答。Herdr 把本机和远程机器上的终端按工作区组织起来，还能把各个工作区里的 Agent 按运行状态列在一起。

Herdr 把界面插件叫作 Mod。窗口里的侧栏、标签栏和窗格标题都可以换。布局文件决定每个位置加载哪个 Mod，Mod 用 JavaScript 写，负责显示内容、响应点击和按键。

Herdr 的默认侧边栏并不适合大量 Agent 加大量机器的工作环境。为此，我重新打造了 Herdr 的侧边栏以及主界面，让他更适合多 Agent 协作的工作环境。

[![Herdr 里并排打开了两个英文 Pi 会话。侧栏展开了两组子 Agent，黄色圆环表示工作中，绿点表示已完成。](/public/herdr/workspace.webp)](/public/herdr/workspace.webp)

**[jwu/herdr-sidebar-mods](https://github.com/jwu/herdr-sidebar-mods) 里的五个插件**

- **工作区列表**（[`sidebar-spaces`](https://github.com/jwu/herdr-sidebar-mods/tree/5b3ef9f94afa1c1a5ad356fb9851eea05b793c23/mods/sidebar-spaces)）按机器列出工作区，显示 CPU 和内存占用、Git 分支和监听端口。点击本地端口就能打开网页。
- **Agent 列表**（[`sidebar-agents`](https://github.com/jwu/herdr-sidebar-mods/tree/5b3ef9f94afa1c1a5ad356fb9851eea05b793c23/mods/sidebar-agents)）按状态列出各个项目的 Agent。展开主会话可以查看子 Agent，没来得及细看的回复可以标成未读。
- **标签栏**（[`sheet-tabs-mine`](https://github.com/jwu/herdr-sidebar-mods/tree/5b3ef9f94afa1c1a5ad356fb9851eea05b793c23/mods/sheet-tabs-mine)）用转动的圆环和彩色圆点显示 Agent 的状态，还能记住每个工作区打开的侧面板。
- **窗格标题**（[`pane-header`](https://github.com/jwu/herdr-sidebar-mods/tree/5b3ef9f94afa1c1a5ad356fb9851eea05b793c23/mods/pane-header)）显示程序图标、窗格名、终端编号和工作目录。点击编号就能复制完整的终端地址。
- **工作区状态栏**（[`sidebar-workspace-status`](https://github.com/jwu/herdr-sidebar-mods/tree/5b3ef9f94afa1c1a5ad356fb9851eea05b793c23/mods/sidebar-workspace-status)）在左下角显示当前工作区所在的机器和 Git 分支。点击齿轮就能打开 Herdr 设置。

## 定制自己的 Herdr 界面

### 配色

我用的是 One Half Dark 配色。

### 工作区列表（Spaces）

下图里，两台机器上都开了 `dwbonk`。只看项目名，很容易进错终端。把工作区按机器分组以后，先找 **Local** 或 **macbook-m5**，再看项目名和分支，就知道该点哪一行了。点机器名旁边的箭头，可以收起整组工作区。

选中的工作区有一整条底色。工作区里有多个 Agent 时，状态图标优先显示需要我回答的任务。展开工作区，还能看到各个终端下面的子 Agent。

为了方便对照，我把两个面板并排放在一起。实际用的时候，**Spaces** 在上，**Agents** 在下。

[![左边是按机器分组的 Spaces，可以看到项目、分支和端口。右边是按状态分组的 Agents，展开后能看到 pi-test 和 pi-test2 两个子终端。](/public/herdr/sidebar.webp)](/public/herdr/sidebar.webp)

#### 拖动机器和工作区排序

拖动排序后，快捷键也跟着变。把 `editor` 从第二位拖到第一位，切到它的快捷键就从 `Ctrl+2` 变成了 `Ctrl+1`。

{% include terminal-demo.html folder="herdr" clip="reorder" width="1968" height="1420" label="把 build-box 拖到 Local 上方，用 Ctrl+2 切到 editor。将 editor 拖到第一位后，用 Ctrl+1 切到同一个工作区。" %}

#### 机器的负载和连接状态

同时在几台机器上跑 Agent，我最关心两件事。远程机器还连得上吗？当前机器的 CPU 和内存情况如何？

我把这两类信息都放在了 **Spaces** 里。

- 机器图标的颜色表示**连接状态**。绿色表示已连接，黄色表示正在连接，红色表示无法连接。连不上时，机器名旁边还会显示 **unreachable**。
- 机器名下方显示**CPU 和内存占用率**。从 CPU 曲线能看出负载是短暂升高，还是一直居高不下。内存用量用横条表示。两项指标的[颜色提示](https://github.com/jwu/herdr-sidebar-mods/blob/5b3ef9f94afa1c1a5ad356fb9851eea05b793c23/mods/sidebar-spaces/main.js#L465-L504)相同，达到 70% 变黄，达到 85% 变红。

{% include terminal-demo.html folder="herdr" clip="machine" width="1968" height="1420" label="蓝框标出机器图标和连接状态，紫框标出 CPU 和内存占用。连接中断后读数消失，重连后恢复。" %}

我还给 Mac 上的 **Local** 加了个咖啡杯按钮。点亮它，Herdr 会调用 `caffeinate`，让屏幕和电脑在无人操作时保持唤醒。再点一次就恢复原来的休眠设置。合上笔记本的盖子，电脑还是会睡眠。

#### 项目的 Git 状态

几个 Agent 同时改不同的项目，我想知道它们各自在哪个分支上工作，改了多少个文件，还有哪些提交没推送。

我把**当前分支**和**远程仓库名**放在了项目名旁边。比如，`main ▸ origin` 表示当前分支是 `main`，它跟踪的上游分支在 `origin` 上。

- **文件改动**。黄色的 `*3` 表示有 3 个文件的改动还没提交。合并时遇到冲突，旁边还会出现红色的叉号和有冲突的文件数。
- **提交差异**。绿色的 `↑2` 表示本地分支比上游多了 2 个提交，红色的 `↓1` 表示上游有 1 个提交还没合进来。两个箭头同时出现，说明两边都有新提交。

{% include terminal-demo.html folder="herdr" clip="git" width="1968" height="1420" label="对照 git status 输出查看 Blog 工作区的分支、文件改动、提交差异和合并冲突" %}

#### 监听端口

几个项目都开着预览服务，哪个端口对应哪个项目？我把**监听端口**列在了各自的工作区下面。

比如，我在 **Blog** 里运行 `./preview 4018`，等侧栏刷新，项目名下面就会出现蓝色的 `4018`。停掉服务，侧栏下次刷新时，这个端口就消失了。

- **本地服务**。点一下端口号，就能在浏览器里打开预览页面。
- **远程服务**。远程机器上的 `localhost` 指的是它自己。点一下端口号，就能把远程主机名和端口一起复制到剪贴板。

{% include terminal-demo.html folder="herdr" clip="port" width="1968" height="1420" label="在 Blog 工作区启动和停止预览服务，查看监听端口 4018 的出现和消失" %}

### Agent 列表（Agents）

同时开着好几个 Pi，哪个在等我回答？哪个已经干完了？我不想挨个切到终端里看，就把这些对话按状态排在了 **Agents** 里。

#### 按状态或工作区找 Agent

我平时用 **Priority**，把需要我处理的对话排在前面。列表从上到下分成五组，空的分组会自动隐藏。

- **Needs you**：<span aria-hidden="true" style="color:#e06c75;font-weight:700">!</span> 红色感叹号，Agent 有问题要问我，或是有操作需要我确认。
- **Done**：<span aria-hidden="true" style="color:#98c379;font-weight:700">●</span> 绿色实心点，Agent 已经给了答复。
    - **Partial Done**：<span aria-hidden="true" style="color:#e5c07b;font-weight:700">●</span> 黄色实心点，主 Agent 已经给了答复，还有子 Agent 在工作。
- **Unread**：<span aria-hidden="true" style="color:#61afef;font-weight:700">●</span> 蓝色实心点，表示我手动标成未读的对话。
- **Working**：<svg class="herdr-working" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.4" stroke-opacity=".24"/><path d="M12 2.6a9.4 9.4 0 0 1 9.4 9.4"/></svg> 黄色圆环一直在转，Agent 还在工作。
- **Idle**：<span aria-hidden="true" style="color:#5c6370;font-weight:700">○</span> 灰色空心圈，Agent 在等下一条消息。

如果我想看看同一个项目里的几个 Pi 都在做什么，就点 **Agents** 右边的时钟，选 **Grouped by space**。这样，即使一个已经做完，另一个还在跑，它们也会排在同一个工作区下面。

{% include terminal-demo.html folder="herdr" clip="agents" width="1968" height="1420" label="切换优先级和工作区分组，查看 pi-tasks 从 Working 移到 Done，以及子 Agent scout 工作时主会话的绿点如何变黄再变回绿色" %}

同一个项目开了好几个 Pi，光看目录名还分不清。我会再看这一行的机器名、终端编号和 Git 分支。右边的时间从上次状态变化算起，点开刚完成的对话，计时不会清零。

点一下会话就能切到对应的终端。反过来，从标签页切换到另一个 Agent，侧栏也会滚到它所在的位置。

#### 鼠标悬停时的操作

有时候我看过 Pi 的答复，想留到稍后再处理。把鼠标移到主 Agent 那一行，原来显示时间的位置就会出现操作按钮。

- **标为未读**（Mark as unread）：会话空闲时，点一下划了斜线的眼睛，会话就会移到 **Unread**。点对勾可以标为已读（Mark as read）。发出下一条消息，未读标记也会自动清掉。
- **置顶**（Pin to the top）：点图钉把常看的会话固定在列表顶部。再点一次就取消置顶（Unpin）。

主 Agent 和子 Agent 都能**复制终端地址**（Copy terminal address）。打开终端编号显示后，鼠标移到会话上，编号旁边就会出现复制按钮。远程终端的地址还带着机器名。

把鼠标移到子 Agent 那一行，右边还有两个按钮。

- **保留为标签页**（Keep as tab）：子 Agent 还在后台运行时，点右上箭头，就能把它的终端放到独立的标签页里。看完以后，点窗格右上角的斜箭头（Send back），就能收起标签页。子 Agent 还在运行，回到 **Agents** 里就能找到它。
- **关闭终端**（Close terminal）：点子 Agent 那一行的叉号，终端就会关闭，子 Agent 的进程也随之结束。机器名旁边的垃圾桶计数会加 1，表示这台机器上又多了一条已结束的终端记录。

{% include terminal-demo.html folder="herdr" clip="agent-hover" width="1968" height="1420" label="悬停在 pi-tasks 上标记未读、恢复已读、置顶和取消置顶，再把 scout 的地址 t3 粘贴到 Pi 输入框，打开 scout 标签页，收回到 Agents 后关闭终端，垃圾桶计数从 0 变为 1" %}

### 标签栏（Sheet Tabs）

按 `Cmd+B` 收起侧栏以后，我还想知道别的标签页里有没有 Pi 在等我。于是我把[状态提示](https://github.com/jwu/herdr-sidebar-mods/blob/5b3ef9f94afa1c1a5ad356fb9851eea05b793c23/mods/sheet-tabs-mine/main.js#L235-L236)也放到了标签名旁边。

<a href="/public/herdr/tabs.webp" style="max-width:520px;margin:1.5em auto"><img src="/public/herdr/tabs.webp" alt="Sidebar 是当前标签页，Tests 旁边有黄色圆环，Docs 旁边有绿点。"></a>

左边的程序图标告诉我窗格里跑的是什么。图里的 **Tests** 还在跑，**Docs** 已经完成了。一个标签页里有多个窗格时，Herdr 会选出最需要处理的状态。有 Agent 等我回答时，标签栏优先显示红点。

同一个工作区里的标签页也能[左右拖动排序](https://github.com/jwu/herdr-sidebar-mods/blob/5b3ef9f94afa1c1a5ad356fb9851eea05b793c23/mods/sheet-tabs-mine/main.js#L224-L229)。比如，把 **Docs** 拖到 **Tests** 上松手，**Docs** 就排到了第二位。按 `Cmd+2` 就能切到它。

标签栏右边的 **Files** 和 **Changes** 分别打开文件列表和改动列表。写博客时打开 **Files** 找配图，切到插件项目打开 **Changes** 看代码，再切回来，博客这边仍然是 **Files**。我把[面板的打开状态](https://github.com/jwu/herdr-sidebar-mods/blob/5b3ef9f94afa1c1a5ad356fb9851eea05b793c23/mods/sheet-tabs-mine/main.js#L41-L80)按工作区分开保存了。

[![左边是博客工作区的 Files 面板，右边是插件工作区的 Changes 面板，列出了三个改过的文件。](/public/herdr/panels.webp)](/public/herdr/panels.webp)

### 窗格标题栏（Pane Header）

两个窗格里都开着 Pi，程序图标就分不出它们了。我可以用 **Rename** 给窗格起个名字。标题栏优先显示我起的名字，后面跟着终端编号和工作目录。

[![Herdr 完整窗口。左侧是 Blog 工作区的端口 4018，上方窗格标出名称 Blog preview、终端编号 t1 和工作目录，下方是 Pi 的窗格标题栏。](/public/herdr/addresses.webp)](/public/herdr/addresses.webp)

点一下 `4018` 可以打开预览。点一下 **Blog preview** 旁边的 `t1`，复制的就是终端地址。远程终端的标题里也只显示短编号，[复制出来的地址还带着机器名](https://github.com/jwu/herdr-sidebar-mods/blob/5b3ef9f94afa1c1a5ad356fb9851eea05b793c23/mods/pane-header/main.js#L120-L128)。

鼠标移到标题栏上，右边会出现向右分屏、向下分屏、放大或还原、关闭窗格的按钮。把子 Agent 单独放进窗格后，只要它的父终端还在，右边就会多出一个箭头。

[![Herdr 左侧的子 Agent scout 和右下角的 Pi 窗格共用终端编号 t8，窗格标题栏最右边的斜箭头是 Send back。](/public/herdr/child-pane.webp)](/public/herdr/child-pane.webp)

点击 **Send back**，Herdr 会[收起子终端的窗格](https://github.com/jwu/herdr-sidebar-mods/blob/5b3ef9f94afa1c1a5ad356fb9851eea05b793c23/mods/pane-header/main.js#L139-L147)。子 Agent 还在运行，展开主 Agent 就能再找到它。

### 工作区状态栏（Workspace Status）

我把机器和 Git 分支放在窗口左下角。连到远程机器时，能从连接地址里读出 IP 就显示 IP，否则显示机器名。

[![Herdr 窗口左下角的工作区状态栏，依次标出本机 Local、Git 分支 main 和全局设置齿轮。](/public/herdr/footer.webp)](/public/herdr/footer.webp)

把侧栏拖窄，机器名和分支会收进图标里。鼠标停在图标上就能看到详情。旁边的齿轮打开 Herdr 的全局设置。

### 侧栏设置

点 **Spaces** 右边、加号左边的滑杆图标，就能打开侧栏设置。

<div style="display:grid;grid-template-columns:minmax(0,2.29fr) minmax(0,1fr);gap:1.5%;margin:1.5em 0">
  <a href="/public/herdr/settings-entry.webp"><img src="/public/herdr/settings-entry.webp" alt="Herdr 窗口左上角，Sidebar settings 标出 Spaces 标题栏里的滑杆按钮。"></a>
  <a href="/public/herdr/settings.webp"><img src="/public/herdr/settings.webp" alt="Ultimate Sidebar Settings 里的 General、Spaces、Agents 和 Updates 四组设置。"></a>
</div>

比如不想看端口，可以关掉 **Listening ports**。想让子 Agent 默认收起来，就关掉 **Expand child agents by default**。

- **General** 里可以调整状态图标的位置，分别开关 Git 信息和父子终端编号。
- **Spaces** 里可以选择是否显示机器负载、监听端口和咖啡杯按钮。
- **Agents** 里除了排序和展开方式，还能选未读标记的颜色。**Clear unread when** 选 **Viewed**，离开再回来就算读过。选 **Marked read**，要点对勾才算读过。两种设置下，发起新一轮对话都会清掉未读标记。
- **Updates** 默认每 6 小时检查一次新版本，也可以点 **Check now**。发现新版本时，设置按钮上会多一个点。插件只提示更新，不会自动安装。

#### 大仓库里少跑几次 Git

想知道当前分支，只要读 Git 的引用。想知道改了多少文件，还得检查工作区。**Spaces** 和 **Agents** 都要显示这些信息，所以我让它们共用查询结果。

遇到扫描很慢的仓库，可以在 `~/.config/herdr-app/shared.json` 里按路径设置 [`sidebar.git.pathModes`](https://github.com/jwu/herdr-sidebar-mods/blob/5b3ef9f94afa1c1a5ad356fb9851eea05b793c23/README.md#usage)。例如，下面第一项只读分支和上游信息，第二项关闭远程归档目录的 Git 检查。没有单独配置的目录默认用 `full`，也会统计文件改动。

```json
{
  "sidebar.git.pathModes": {
    "/srv/monorepo": "refs",
    "vps:/srv/archive": "off"
  }
}
```

### 常用快捷键

在我这台 Mac 上，切工作区和切标签页的按键只差一个修饰键。

- `Ctrl+2` 切到侧栏里第二个可见的工作区。
- `Cmd+2` 切到当前工作区的第二个标签页。

下面两段演示用脚本调用 Herdr 命令，蓝色键帽标出我在 Mac 上绑定的快捷键。

{% include terminal-demo.html folder="herdr" clip="navigate" width="1490" height="526" label="从 Tasks 切到 Sidebar 工作区，切换 Modules 和 History 标签页，再回到 Tasks" %}

我在这台 Mac 的 `~/.config/herdr-app/keys.json` 里给 `main-mine` 单独配了 `Ctrl+1` 到 `Ctrl+9`。下面摘了前两项。

```json
{
  "layout:main-mine": {
    "ctrl-1": "sidebar-spaces.pick1",
    "ctrl-2": "sidebar-spaces.pick2"
  }
}
```

为什么不直接用内置的 `space.select:2`？我可以拖动机器名给侧栏排序，Herdr Core 里的工作区顺序却没变。`sidebar-spaces.pick2` 会[按侧栏当前的显示顺序找工作区](https://github.com/jwu/herdr-sidebar-mods/blob/5b3ef9f94afa1c1a5ad356fb9851eea05b793c23/mods/sidebar-spaces/main.js#L807-L812)。这样，按 `Ctrl+2` 选中的就是眼前第二个工作区。

分屏时，我用这几组按键。

- `Cmd+D` 在右边新开窗格，`Cmd+Shift+D` 在下边新开窗格。
- `Cmd+Option+方向键` 把焦点移到相邻窗格。
- `Cmd+Shift+Enter` 放大当前窗格，再按一次恢复分屏。
- `Cmd+B` 隐藏或显示侧栏。

{% include terminal-demo.html folder="herdr" clip="panes" width="1490" height="638" label="向右分屏，把焦点移回左边，放大左边的窗格再恢复分屏" %}

## 让多个 Pi 分工

我用 [pi-herdr-agents](https://github.com/jwu/pi-herdr-agents) 让多个 [Pi](/setup/pi/) 在 Herdr 里协作。比如，想换掉 Godot 项目的启动场景，我可以直接对 Pi 说：

> 让两个子 Agent 分头查一下。一个看项目启动时加载哪个场景，另一个看单元测试对这个场景有什么要求。

主 Agent 用 `hc_subagent` 给两个子 Agent 各开一个 Herdr 终端。它们查代码的时候，我还可以跟主 Agent 讨论怎么改。查完以后，子 Agent 用 `hc_send` 把结果发回来。

这套工作流是怎么设计的，我会在[《Pi + Herdr 多 Agent 工作流设计》](/wiki/pi-herdr/)里详细介绍。

## 安装与配置

### 安装插件和布局

我这套 `main-mine` 布局需要 Herdr App 0.1.19 或更新的版本。下载 [v0.22.0](https://github.com/jwu/herdr-sidebar-mods/releases/tag/v0.22.0)，解压后在仓库根目录执行[安装命令](https://github.com/jwu/herdr-sidebar-mods/blob/5b3ef9f94afa1c1a5ad356fb9851eea05b793c23/README.md#ready-to-use-layout)。

```sh
sh scripts/install.sh
herdr-app do layout.switch '{"name":"main-mine"}'
```

第一条命令安装五个插件、两份布局和 One Half Dark 主题。第二条命令切换到 `main-mine`。这份布局沿用 Herdr 的全局主题，想用截图里的配色，在设置里选 `one-half-dark`。如果只想用终端，不需要侧栏，可以换成 `terminals-one-half-dark`。

[安装脚本](https://github.com/jwu/herdr-sidebar-mods/blob/5b3ef9f94afa1c1a5ad356fb9851eea05b793c23/scripts/install.sh)会更新插件，保留已有的同名布局和主题。如果升级后左下角还是旧的机器菜单，可以把新版的 `layouts/main-mine.json` 换个文件名，放进 `~/.config/herdr-app/layouts/`，再切到新布局。

### 我的配置文件

我用 [chezmoi](https://www.chezmoi.io/) 管理 `~/.config/herdr-app/` 下的配置。`settings.json` 由 dotfiles 里的模板生成。每次运行 `chezmoi apply` 时，[安装脚本](https://github.com/jwu/dotfiles/blob/daa981f4348211938969d92baccb165f15e08b0f/run_after_16-herdr-mods.sh.tmpl)会从 `jwu/herdr-sidebar-mods` 同步插件、布局和主题。

- [`settings.json`](https://github.com/jwu/dotfiles/blob/daa981f4348211938969d92baccb165f15e08b0f/dot_config/herdr-app/settings.json.tmpl) 设置界面字体、终端字体、字号和主题。
- [`themes/one-half-dark.json`](https://github.com/jwu/herdr-sidebar-mods/blob/5b3ef9f94afa1c1a5ad356fb9851eea05b793c23/themes/one-half-dark.json) 给终端、侧栏、标签页和菜单配色。
- [`layouts/main-mine.json`](https://github.com/jwu/herdr-sidebar-mods/blob/5b3ef9f94afa1c1a5ad356fb9851eea05b793c23/layouts/main-mine.json) 决定窗口分成哪几块，每块用哪个模块。

{% comment %}
排序演示用两个隔离的本地 Core，Local 打开 Blog，build-box 依次打开 docs 和 editor。给插件副本加临时命令，依次调用机器标题和工作区行的按下、移动、松开处理函数。保留插件渲染的插入线和松手后的真实排序，右侧换用同一窗口的英文 Pi 示例会话。后期合成指针和波纹。先把 build-box 拖到 Local 上，调用 sidebar-spaces.pick2 选中 editor，再用 pick3 回到 Blog。把 editor 拖到 docs 上后调用 pick1，核对两次选中的工作区 ID 一致。键帽按本机绑定提前显示，切换镜头沿用上一段的机器采样和 Agents 列表。松手前分别停 26 帧和 24 帧。每秒 30 帧，H.264 CRF 15，关键帧间隔 60 帧。
机器状态演示用 hc machine add --via 连接第二个本地 Core，命名为 build-box，窗口为 984×710，缩放 120%，侧栏宽度设为 335。右边是插件开发时的英文 Pi 会话副本。记录已连接、重连中、无法连接、恢复连接四种画面，剪去轮询等待时间。第 0.85 秒标连接状态，第 2.25 秒标负载，第 6、8.5、11.5 秒切换状态，14.5 秒结束。保留完整窗口，导出 1968×1420，编码参数同下。
英文界面复录用独立的 Herdr App 和 Core，保留 One Half Dark 和本机 Pi 扩展。全景图用两个历史 Pi 会话副本，本地示例模型驱动后台状态。Agent 列表分组和父子状态合为一段短片，沿用机器状态短片的窗口和编码参数，右侧为英文 Pi 会话副本。用本地示例模型控制后台 Pi 的回复时间，每秒采集 30 帧。前 17 秒调用 sidebar-agents.sort-grouped 和 sidebar-agents.sort-priority 切换分组，再让 pi-tasks 完成。后 13 秒用 hc run --parent t1 --no-notify --bg --name scout 启动子会话，保持主会话为 Done，记录子会话从空闲到工作再到完成的过程。
悬停短片沿用父子会话短片的完整窗口和编码参数。用隔离插件副本设置 hovered 和 hoveredChild，按原插件的悬停样式渲染。主会话 pi-tasks 空闲时，用 markUnread、markRead 和 terminal.pin 依次切换未读、已读、置顶和取消置顶。子会话 scout 的地址写入演示变量，沿用插件的 Copied 提示，不改系统剪贴板。指针移到 Pi 输入框后，提前 17 帧显示 Cmd+V，按本机 terminal.paste 的绑定标键。实际通过 hc attach 向 t2 发送带括号粘贴序列的 scout 地址 t3，不回车。将录到的输入框合入同一窗口，标注 66 帧。用 terminal.keep 打开独立标签页，在顶部标签栏标出 scout，保留 76 帧。点 Send back 对应 terminal.park，标出 Agents 下的 scout，停留 65 帧。再从子会话行点叉号，对应 terminal.kill，标出 Local 旁的垃圾桶计数从 0 变为 1，停留 93 帧。后期叠加英文引线和指针，每次标注 58 帧，指针用 26 帧移到按钮上，点击波纹持续 18 帧，第 4 帧后切换到结果画面。
Git 和端口短片沿用机器状态短片的完整窗口和编码参数。Git 用两个本地克隆和一个裸仓库，依次记录干净分支、修改三个文件、分两次提交、获取另一份克隆的提交、合并冲突、解决冲突并推送。每次用 git status -sb 对照侧栏，剪去操作和等待刷新的时间。
端口短片在 Blog 工作区逐字输入 ./preview 4018，每字 0.2 秒，脚本执行 python3 -m http.server 4018 --bind 127.0.0.1。用 Ctrl+C 停止服务，剪短侧栏轮询等待时间。回车和 Ctrl+C 均提前 0.5 秒标键。
切换短片从 Tasks 开始，依次调用 sidebar-spaces.pick2、tab.select 2、tab.select 1、sidebar-spaces.pick3。分屏短片从 Modules 的 ls -1 mods 开始，依次调用 pane.split right、pane.go left 和两次 pane.zoom。每步提前 0.5 秒标键，切换后保留 1.2 秒，移除键帽再停 1 秒，末步停 2.1 秒。切换和分屏短片按每秒 10 帧编排，导出时用 -r 30 -g 60，避免 Chrome 跳到末尾 0.1 秒后无法继续循环。其余参数为 libx264 CRF 15、yuv420p、无声、faststart。
{% endcomment %}
