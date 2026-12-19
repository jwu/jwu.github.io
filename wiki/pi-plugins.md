---
layout: page
lang: zh-CN
featured: 3
title: 我的 Pi 插件
description: 我为什么删掉文件撤销功能，怎样让 Ghostty 在 Linux 上显示进度，以及何时把临时对话送回主会话。
keywords: 插件 扩展 pi-config pi-powerline pi-ask pi-btw pi-webfetch pi-media-gen pi-tasks pi-filechanges pi-subagents pi-agent-profiles pi-herdr-agents
---

2026 年 5 月，我在 `pi-btw` 的设计笔记里写了一句「目前没有需求，先不实现」。11 月 26 日，我[提交了第一版侧窗](https://github.com/jwu/pi-btw/commit/551bd927942f79c003c45351c2c8433fb26c2b85)。

早在 5 月，我就给另一个插件删过功能。[pi-filechanges](https://github.com/jwu/pi-filechanges) 原本能接受和撤销改动。写完第一版，隔天我就删掉了这两个功能。

这两次取舍都和我在 Pi 里怎么工作有关。临时问一句话，我希望自己决定要不要把答案带回主会话。改过的文件也是一样。我想随时看见改动，至于最后保留哪些内容，还得看过差异再决定。

## pi-btw 只在打开时读取主会话

假设主会话正在改游戏菜单，我想顺便弄懂 Godot 怎么处理手柄焦点。直接在主会话里问，后面的对话会夹着一段和这次修改无关的讨论。另开一个空会话，又得重讲菜单的结构。

我给 [pi-btw](https://github.com/jwu/pi-btw) 选了一个折中的办法。在 Pi 全屏模式下输入 `/btw`，右侧会打开一个临时会话。它把打开那一刻的主对话复制到内存里。主会话随后又改了哪些文件，侧窗不会自动知道。

如果只想弄懂一个概念，问完直接关掉侧窗。主会话里不会多出这段讨论。如果发现菜单关闭时应该把焦点交还给某个按钮，在侧窗输入 `/submit`。插件会把讨论摘要发回主会话，再关闭侧窗。

要试这个功能，先安装插件，重新启动 Pi。在有几轮对话的会话里输入 `/btw`，问它刚才讨论了哪个文件。

```sh
pi install npm:@johnnywu/pi-btw
```

如果需要我做决定，Agent 会用 [pi-ask](https://github.com/jwu/pi-ask) 列出选项和预览。我维护的版本从 [eko24ive/pi-ask](https://github.com/eko24ive/pi-ask) 分出。菜单应该返回上一层还是直接关闭，这类问题适合列成选项，我也能自己填答案。

## pi-filechanges 为什么只记录两种工具

5 月 6 日，我在开发日志里记下了 pi-filechanges。起初我考虑过，只要 Pi 用 `edit` 或 `write` 改过一个文件，就继续监听这个文件。这样即便我在编辑器里手动改了几行，列表也能更新。

当时我在笔记里列了几个难处。不同操作系统的文件监听行为有差异。轮询 `git status` 只能覆盖 Git 仓库。Pi 还可能修改当前工作目录之外的文件。即使监听到了所有改动，我也很难从一份差异里分清哪些行是我后来改的，哪些行可以让插件撤销。

5 月 7 日，我[删掉了接受和撤销命令](https://github.com/jwu/pi-filechanges/commit/b8cd25a68621fd44dcde339081932702f776eb10)。现在列表只记录当前 Agent 通过 `edit` 和 `write` 修改的文件，显示各个文件增删了多少行。Shell 命令和外部编辑器改的内容，提交前我会用 Git 单独核对。

这个改动还省掉了一次等待。`/filechanges clear` 只清空记录，不修改文件。5 月 8 日，我让[列表开关和清空命令都能在 Agent 工作时执行](https://github.com/jwu/pi-filechanges/commit/77dd33462ee2b8a9763e6f1770669d82bad31234)。输入 `/filechanges` 可以切换列表的显示状态。

11 月我又修了一个[符号链接引起的路径问题](https://github.com/jwu/pi-filechanges/commit/2be76d22cff473cfcf5d292fdc1f0fd602412354)。如果工作目录和工具使用的路径经过不同的符号链接，同一目录里的文件也会显示成一长串 `../`。现在插件先解析父目录的真实路径，再计算相对路径。

## Ghostty 的进度条为什么每 10 秒才动一下

Pi 开始工作时，`terminal-signals` 给 Ghostty 发送进度信号 `OSC 9;4;3`，结束时用 `OSC 9;4;0` 清除提示。Ghostty 连续 15 秒没收到进度信号，就会隐藏提示。

我在 5 月的笔记里记下了解法，每 10 秒补发一次信号。6 月，我把终端信号和标题动画[合进了 pi-config](https://github.com/jwu/pi-config/commit/3c68a90cf06c72b762dee7e9e7815acd4fe0a6c0)。到 9 月在 Linux 上看，提示一直在，进度条却每 10 秒才动一下。

macOS 会自己播放动画，定期通知 Ghostty 任务还在运行就够了。Linux 上，Ghostty 的 GTK 后端每收到一次信号才调用一次 `gtk_progress_bar_pulse()`。两边用相同的间隔，看到的效果就不同。

9 月 23 日，我[按平台调整了发送间隔](https://github.com/jwu/pi-config/commit/42742a934a0cf12627a1caf0863d0e13d31299e8)。下面这行代码返回的单位是毫秒。

```ts
return platform === 'linux' ? 50 : 10_000;
```

现在 Linux 每 50 毫秒收到一次信号，其他平台仍是 10 秒。进度条表示 Agent 还在工作，不能用它估算任务完成了多少。

## pi-tasks 怎样处理做完又要改的任务

我用 [pi-tasks](https://github.com/jwu/pi-tasks) 跟踪交付结果。任务列表里有两种状态，我后来都补了返回上一步的操作。

| 遇到的情况 | 状态变化 | 保留或清除的内容 |
| --- | --- | --- |
| 复验时发现原问题还没解决 | `done` → `working` | [重新打开原任务](https://github.com/jwu/pi-tasks/commit/415494e37dc274155b781ebf7363b875f17be739)，沿用原来的任务编号。 |
| 任务在等我决定，我想先搁置 | `need_you` → `pending` | [撤下等待答复的提示](https://github.com/jwu/pi-tasks/commit/8c839aa3f4d412bf850df492b9eb86347395d5f2)，任务留在待办里。 |

第二种情况还有个回放测试。重新打开会话后，任务应该仍在待办里，已经撤下的问题也不该再出现。

## 按用途查找其他扩展

| 用途 | 项目 |
| --- | --- |
| 模糊匹配文件名、高亮搜索结果、显示终端进度 | [pi-config](https://github.com/jwu/pi-config) 里的 `fuzzy-at`、`grep-highlight`、`terminal-signals` |
| 查看当前模型和会话状态 | [pi-powerline](https://github.com/jwu/pi-powerline) |
| 读取网页和视频字幕 | [pi-webfetch](https://github.com/jwu/pi-webfetch) |
| 用参考图生成素材 | [pi-media-gen](https://github.com/jwu/pi-media-gen) |
| 在独立进程里执行短任务 | [pi-subagents](https://github.com/jwu/pi-subagents) |
| 让子 Agent 在可以随时接入的终端里工作 | [pi-herdr-agents](https://github.com/jwu/pi-herdr-agents) |
| 在多个扩展里共用 Markdown 角色定义 | [pi-agent-profiles](https://github.com/jwu/pi-agent-profiles) 共享库 |

我会在[《Pi + Herdr 多 Agent 工作流设计》](/wiki/pi-herdr/)里介绍多个 Pi 如何分工。所有项目的源码入口都在[「我的作品」](/tools/#pi)里。
