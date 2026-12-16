---
layout: page
lang: zh-CN
featured: 1
title: 我怎么配置 Pi + Herdr
description: 在 Herdr 里启动 Pi，让两个子 Agent 分头查代码。用一条 Godot 测试核对它们的回报。
keywords: Agent 多终端 hc pi-herdr-agents 配置 协作 侧栏
---

我希望把任务交给子 Agent 后，还能和主会话继续讨论。要是测试停在一个提示框上，我也能直接进终端回答。

我用 Pi 运行 Agent，用 Herdr Core 管理终端。[pi-herdr-agents](https://github.com/jwu/pi-herdr-agents) 把两者接起来。下面用我的 Godot 模板做一次练习。两个子 Agent 分别查工程设置和单元测试，主会话根据它们的回报判断，换掉游戏的启动场景会不会影响测试。

## 在 Herdr 里启动 Pi

先安装 [Pi](https://pi.dev/) 和 [Herdr Core](https://github.com/jwu/dotfiles/blob/main/docs/herdr.md)。扩展要求 Pi 1.6 或更高版本，Herdr Core 0.1.21 或更高版本。先在普通终端里给 Pi 配好模型，确认能收到回复。练习只读代码，无需安装 Godot。

1. **检查命令路径**。在 Bash 或 Zsh 里运行下面两条命令。每条命令都应输出可执行文件的路径。如果有一条没有输出，先检查相应程序的安装目录是否在 `PATH` 里。

   ```sh
   command -v pi
   command -v hc
   ```

2. **安装扩展**。安装完成后，新启动的 Pi 会加载扩展。

   ```sh
   pi install npm:@johnnywu/pi-herdr-agents
   ```

3. **打开示例工程**。如果本地已有 [Godot 模板](https://github.com/jwu/godot-template)，直接进入仓库根目录。首次下载时运行下面两条命令。

   ```sh
   git clone https://github.com/jwu/godot-template.git
   cd godot-template
   ```

4. **启动并接入主会话**。第一条命令让 Herdr Core 在后台启动 Pi，第二条命令在当前窗口显示 Pi 的输入框。

   ```sh
   hc run --bg --name pi-lead -- "$(command -v pi)"
   hc attach pi-lead
   ```

如果 `pi-lead` 仍在运行，再次接入时只执行 `hc attach pi-lead`。退出主会话里的 Pi 进程时，子 Agent 默认也会退出。

## 派发任务并核对结果

把这段话发给主会话。

> 用 `hc_subagent` 启动两个子 Agent，都只读文件。一个从工程设置查游戏启动时加载哪个场景，另一个从单元测试查入口场景必须满足哪些条件。各自用 `hc_send` 回报文件路径和结论。根据两份回报，解释换掉入口场景后测试还能检查什么。

任务发出后，主会话可以继续接收你的消息。想看其中一个子 Agent 在做什么，让主会话用 `hc_agents` 列出终端地址。在另一个终端运行 `hc attach`，参数填返回的地址。例如，地址为 `t7` 时运行 `hc attach t7`。

收到回报后，打开 [Godot 工程设置](https://github.com/jwu/godot-template/blob/main/game/project.godot)和[入口测试](https://github.com/jwu/godot-template/blob/main/game/tests/unit/main_test.gd)，核对两点。

- 测试读取 `application/run/main_scene`。如果在工程设置里指定新场景，测试也会加载新场景。
- 测试把实例化后的根节点转成 `Control`，再检查结果是否为空。如果换成以 `Node2D` 为根节点的场景，即使游戏能启动，这条断言也会失败。

## 没收到回报时查哪里

[第一版扩展](https://github.com/jwu/pi-herdr-agents/commit/2f8f18297db94eea857c133bf8bc6d62e0996442)有一个等待子任务的工具 `hc_wait`。两天后，2026 年 11 月 25 日，我[删掉了等待命令](https://github.com/jwu/pi-herdr-agents/commit/68660475623c0ed6887689352dc006585879037c)。现在 `hc_subagent` 投递完任务就返回。后续的回报靠消息传递，排查时要分清任务停在哪一步。

| 现象 | 检查方法 |
| --- | --- |
| 主会话找不到 `hc_subagent` | 确认 Pi 在 Core 终端里启动，能读到 `HC_TERMINAL_ID`。如果使用自定义角色，再查角色的工具列表。 |
| 子终端已经创建，任务没开始 | 查看 `first_message.sent` 和 `first_message.started`。如果首次投递或启动失败，接入子终端，检查启动提示。 |
| `hc_send` 返回 `queued: true` | 消息已经写入[收件方的邮箱](https://github.com/jwu/pi-herdr-agents/commit/68853e5da10769b4b678061c8f1873f34002a05c)。对方可能还在处理用户输入。重复发送会让同一条要求排队两次。 |
| 主会话收到 `silent_done` | 子会话已结束这一轮，但没有成功回报。用 `hc_read` 读会话记录，核对结果。[缺少回报时的通知规则](https://github.com/jwu/pi-herdr-agents/commit/b1712521506341bec7f7d6ab32d68fc8c184c48c) |

有一次，主会话中断了子任务，发过去的新要求却一直没人处理。原因是主会话和我都会按 Esc。人按 Esc 后，邮箱应该暂停，否则下一条消息会立刻让 Agent 继续工作。主会话为了换任务而中断时，子会话还要接收下一条要求。

12 月 6 日，我[让主会话在中断前先发通知](https://github.com/jwu/pi-herdr-agents/commit/b6b26a330001c2f4dd676336e926b89af77bef8b)。子会话据此区分两种操作。如果你亲手按了 Esc，回到子会话输入消息就能恢复处理。

## 我的日常配置

上面的练习只用到 pi-herdr-agents。我平时还装了任务板、界面扩展和自己的扩展集。下面摘自我的 [dotfiles](https://github.com/jwu/dotfiles)。如果已经有 `~/.pi/agent/settings.json`，只把缺少的包名加到 `packages` 数组里。

```json
{
  "packages": [
    "npm:@johnnywu/pi-config",
    "npm:@johnnywu/pi-herdr-agents",
    "npm:@johnnywu/pi-tasks",
    "npm:pi-powerline"
  ]
}
```

我给[子 Agent 单独设置委派权限](https://github.com/jwu/pi-herdr-agents/commit/9d695e794b91ae771201e64e226e2bca8462dbee)。如果想让子 Agent 继续派发任务，除了给它相应的工具，还要核对角色配置里的 `allowedAgents` 和 `maxDepth`，分别检查允许调用的角色和剩余层数。

桌面上我用 Herdr App 查看这些终端。内置布局会在启动时重写，所以我先复制布局，换个名字保存在 `~/.config/herdr-app/layouts/`。我在 **Spaces** 里选项目，在 **Agents** 里找要接手的终端。布局的具体改法见[侧栏安装说明](https://github.com/jwu/herdr-sidebar-mods)。各个扩展的用途见[我的 Pi 插件](/wiki/pi-plugins/)。
