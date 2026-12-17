---
layout: page
study: orbits
lead: 我经常在几台机器之间切换。桌面可以不同，但找代码、看改动、接着上次的任务干活，这几件事我希望尽量顺手。
title: 开发环境
lang: zh-CN
description: 我的 Arch Linux 桌面、Neovim 插件、Pi 配置和 Herdr 多终端工作流。
---

<div class="jump"><a href="#arch">Arch Linux</a><a href="#neovim">Neovim</a><a href="#pi">Pi</a><a href="#herdr">Herdr</a><a href="#dotfiles">Dotfiles</a></div>

## Arch Linux · 窗口多了以后 {#arch}

主力桌面用 **niri**。我把终端、编辑器和运行中的游戏平铺开，沿水平方向切换。需要换一套窗口布局时，也留着 Hyprland 的配置。

风扇突然转起来时，哪个窗口在忙？我在 Waybar 上显示 GPU 使用率和温度，还维护了一份 [waybar-niri-windows 分支](https://github.com/jwu/waybar-niri-windows)。它从 niri 拿到窗口对应的进程号，再统计整棵进程树的 CPU 占用。

读这个数要留意，等网络响应或者用 GPU 解码视频的窗口，CPU 占用也可能接近零。想判断 Agent 有没有卡住，还得去看终端里最后一条输出。

- **终端**用 Ghostty，备用的 Alacritty 尽量对齐字体、配色、光标和按键。
- **中文输入**用 Fcitx5 + Rime，词库用雾凇拼音。到 macOS 上换成鼠须管。
- **命令行**用 Zsh 和 Starship。常去的目录交给 zoxide，记不清名字就用 fzf 选。

[阅读完整的 Arch Linux 配置介绍](/wiki/arch-linux/) · [窗口规则](https://github.com/jwu/dotfiles/tree/main/dot_config/niri) · [Waybar 模块](https://github.com/jwu/dotfiles/tree/main/dot_config/waybar) · [Ghostty 配置](https://github.com/jwu/dotfiles/tree/main/dot_config/ghostty)

## Neovim · 留住搜索结果 {#neovim}

读一个陌生项目时，我会先搜一个函数名。跳到第三个文件之后，我还想看最初那张结果列表。为此我写了 [gsearch.nvim](https://github.com/jwu/gsearch.nvim)，用 ripgrep 搜整个目录，把结果留在一个可反复打开的分屏里。

| 我的按键 | 用途 |
| --- | --- |
| `<leader>gg` | 搜光标下的单词 |
| `<leader>gs` | 收起或展开搜索结果 |
| `<leader>]` | 通过 LSP 跳到定义 |
| `<leader>gr` | 查看符号引用 |
| `<leader>xd` | 在 Trouble 里看当前文件的诊断 |
| `<leader>ff` | 先清理空白，再用 conform.nvim 格式化 |
| `<leader>w` | 用 trim.nvim 清理空白 |

普通文本搜索也能找到注释、配置和字符串里的名字。想确认两个同名函数究竟调用了哪一个，我再切到语言服务器的引用列表。

插件由 lazy.nvim 管理，界面用 One Dark。代码补全交给 blink.cmp，按下 `/` 搜索时则用自己的 searchcmp.nvim。改完代码，用 Gitsigns 看行级变化，用 Diffview 看整个改动。

[我的 Neovim 配置](/wiki/neovim/) · [查看 init.lua](https://github.com/jwu/dotfiles/blob/main/dot_config/nvim/init.lua) · [我维护的 Neovim 插件](/tools/#neovim)

## Pi · 把常用操作放回终端 {#pi}

我的 Pi 配置分两处。扩展代码放在 [pi-config](https://github.com/jwu/pi-config)，快捷键、角色、提示词和 Skills 由 dotfiles 同步。这样调一个角色的职责时，不需要重新发布插件。

一次普通的改动，我会用到这些功能。

1. 输入 `@` 加文件名的一部分。**fuzzy-at** 跨目录匹配文件，给 Pi 一份明确的上下文。
2. 遇到不影响主任务的小问题，用 **pi-btw** 在旁边开一个临时对话。关闭后，旁支内容不会写回主会话。
3. 用 **pi-filechanges** 看 Pi 通过编辑和写入工具改过的文件。终端命令也可能修改文件，所以收尾时我还会核对 `git status` 和 `git diff`。
4. 工作拆成几项时，用 **pi-tasks** 记下交付目标和进度。遇到需要我做的选择，**pi-ask** 可以直接列出选项和预览。

[我的 Pi 插件](/wiki/pi-plugins/) · [查看 Pi 扩展](/tools/#pi) · [Pi 官网](https://pi.dev/)

## Herdr · 看得见每个 Agent {#herdr}

短任务可以直接交给独立的 Pi 子进程。需要边跑边看、临时补充要求，或者中途接手时，我会用 [pi-herdr-agents](https://github.com/jwu/pi-herdr-agents)，让每个子 Agent 在 Herdr Core 里拥有自己的终端。

比如排查一次启动失败，主会话负责复现条件，一个子会话查资源导入，另一个查入口场景。它们完成后发消息回来。要是其中一个卡住，我能直接打开那个终端，看到它最后跑了什么。

我给 Herdr App 做了两个侧栏面板。**Spaces** 看机器负载、仓库状态和端口，**Agents** 看正在工作的会话、置顶项和未读消息。只需要其中一个也能单独安装。

[侧栏截图和安装说明](https://github.com/jwu/herdr-sidebar-mods) · [Pi + Herdr 配置步骤](/wiki/pi-herdr/)

## Dotfiles · 换一台机器 {#dotfiles}

我用 [chezmoi](https://www.chezmoi.io/) 管理一套配置。Arch Linux 用 niri，macOS 用 AeroSpace，编辑器和命令行工具尽量共用。平台特有的选项放进模板，改一次按键就不用来回找几份配置。

如果你只打算借用一段配置，建议从单个文件看起。已经用 chezmoi 管理环境的话，可以先预览文件差异。

```sh
chezmoi diff --include=files
```

这条命令只展示文件变化。完整仓库还包含装机脚本，整套应用前请单独检查脚本和平台条件。

[浏览我的 dotfiles](https://github.com/jwu/dotfiles)
