---
layout: page
lang: zh-CN
featured: 4
title: 我的 Arch Linux 开发环境
description: Waybar 崩溃后，守护脚本每分钟重启它 232 次。我改了重启条件，也记下了 niri 和 Ghostty 的配置。
keywords: ArchLinux Arch Linux 配置 桌面 niri Wayland Waybar Ghostty Rime Fcitx5 chezmoi dotfiles Neovim
---

锁屏回来，笔记本内屏上还有状态栏，外接屏上那一条却不见了。Waybar 进程还在，重启一次就能恢复。为此我写了个守护脚本，发现缺了一条栏就重启 Waybar。

2026 年 10 月 26 日，Waybar 崩溃了。脚本一发现进程退出，立刻又启动一个。那天早上 8:16 到 8:21，脚本每分钟启动 232 次 Waybar。最后内存耗尽，系统把 Ghostty 和 Chrome 也杀掉了。

## Waybar 进程还在，怎么判断哪块屏幕缺了状态栏？

我的 Arch Linux 桌面用 niri 管理窗口。锁屏再唤醒，显示器列表可能完全没变。只监听显示器接入事件，就会漏掉开头那种情况。

我在 niri 会话里对照下面两条命令的输出。

```sh
niri msg outputs
niri msg layers
```

第一条列出显示器。第二条按显示器列出图层。在我的配置里，每块已连接的屏幕都应该有一项 `Namespace: "waybar"`。如果只在主屏显示状态栏，检查时也要限定主屏。否则脚本会反复尝试恢复副屏的状态栏。

### 给新进程留出启动时间

脚本每 2 秒检查一次。Waybar 刚启动时，进程已经存在，图层却可能还没建好。脚本看到缺栏，又杀掉正在启动的进程。即使 Waybar 自己没有崩溃，也可能反复重启。

10 月 27 日，我把[守护脚本的重启条件](https://github.com/jwu/dotfiles/commit/9e68bca835f54ea25517d05a4cc82762244be623)分成两种。

| 进程状态 | 脚本的处理方式 |
| --- | --- |
| 进程仍在运行 | 启动后的前 8 秒跳过图层检查，之后再按显示器查缺失的状态栏。 |
| 进程在 10 秒内退出 | 记录退出码和存活时长。连续崩溃时，重试前依次多等 1、2、4、8、16、32 秒。 |

这里有一处文档和代码的差异。[Waybar 说明](https://github.com/jwu/dotfiles/blob/main/docs/waybar.md)写的是最多 60 秒。[当时的脚本](https://github.com/jwu/dotfiles/blob/9e68bca835f54ea25517d05a4cc82762244be623/dot_local/bin/executable_waybar-watch)定义了 `MAX_BACKOFF=60`，但计算等待时间时用的是连续崩溃次数。计数最多为 6，代入 `1 << (fail_streak - 1)`，得到的最大额外等待时间是 32 秒。

### 在状态栏里找出忙碌的终端

9 月整理桌面配置时，我记下了 [calico32/waybar-niri-windows](https://github.com/calico32/waybar-niri-windows)。这个模块把当前工作区的窗口位置画成缩略图。开着几个外观相同的终端时，我能按位置找到刚才那个窗口。

我还想知道哪一个终端正在编译代码。niri 提供的是窗口进程号，实际消耗 CPU 的编译器通常是它的子进程。所以[我维护的分支](https://github.com/jwu/waybar-niri-windows)会读取 `/proc`，统计整个进程树的 CPU 活动。

正在等网络响应的 Agent 也可能几乎不用 CPU。要判断它是否还在等输入，我会打开对应的终端看最后几行输出。

## niri 的窗口布局和焦点

写游戏时，我把编辑器和游戏放在相邻两列，把日志终端放在其中一个窗口下方。左右切列，上下切换同一列里的窗口。下面是[我的 niri 快捷键](https://github.com/jwu/dotfiles/blob/main/dot_config/niri/config.kdl.tmpl)。

| 按键 | 动作 |
| --- | --- |
| `Mod + Return` | 启动 Ghostty |
| `Mod + Shift + Return` | 运行 `niri-open-terminal-below`，在当前窗口下方打开终端 |
| `Mod + Left`、`Mod + Right` | 切到左列或右列 |
| `Mod + Up`、`Mod + Down` | 切到上方或下方的窗口 |
| `Mod + Tab` | 查看桌面概览 |
| `Mod + Space` | 打开 fuzzel 启动器 |

如果在旧配置里看到 `Mod + O`，我在 9 月 27 日[把概览键改成了 `Mod + Tab`](https://github.com/jwu/dotfiles/commit/602a8c2f01dfe6b06652d82257c06d563ee342e1)，没有保留旧键。

我起初以为，打开 `focus-follows-mouse`，鼠标在哪个窗口里，键盘输入就会落在哪个窗口。实际很容易试出差别。先把指针停在左边的编辑器里，用键盘切到右边的终端，再在编辑器里轻轻移动鼠标。只要指针没跨过窗口边界，焦点就可能还在终端。

我又打开了 `warp-mouse-to-focus`。用键盘切换焦点时，指针会跟着移到新窗口。打字时，`hide-when-typing` 会隐藏指针。具体判断过程见 [niri 焦点行为笔记](https://github.com/jwu/dotfiles/blob/main/docs/niri.md)。

## Ghostty 最后一行的中文输入

Ghostty 的英文字体用 FiraMono Nerd Font，中文回退到 Sarasa Mono SC 和 Noto Sans Mono CJK SC。输入法用 Fcitx5、Rime 和雾凇拼音。

我测试输入法时，先把光标移到终端最底下一行。Shell 和 Pi 的输入框经常停在那里，候选窗下方的空间最小。

我碰到过两个不同的问题。一次能看到拼音，候选窗却没出现。另一次候选窗出现了，但下方空间不够，niri 把它挪到上面，遮住了正在输入的文字。

9 月 29 日排查遮挡问题时，我用下面的命令单独启动 Ghostty。这样可以先试一个窗口，不用修改整个桌面的环境变量。

```sh
env GTK_IM_MODULE=fcitx ghostty
```

当时的版本是 Ghostty 1.3.1、Fcitx5 5.1.23 和 niri 26.04。Fcitx5 调试信息里的输入前端从 `wayland_v2` 变成了 `dbus`。在同一行再输入中文，候选窗没有挡住输入内容。我随后[修改了 GTK 的输入法配置](https://github.com/jwu/dotfiles/commit/910a2ce6c8f1952aa9dc127416a540336ba28205)。这次只测了 Ghostty，Qt 的设置保持原样。

至于候选窗偶尔消失的问题，我在相同版本上没能复现，原因仍未确定。

### 分开粘贴文本和截图的按键

我用 `Ctrl + V` 往终端贴日志，用 `Ctrl + Shift + V` 给 Pi 贴截图。前一个按键会影响 Neovim 默认的可视块模式。如果你常用这个模式，先给终端粘贴另选一个键。

我的 [Ghostty 配置](https://github.com/jwu/dotfiles/blob/main/dot_config/ghostty/config.ghostty)里有这两行。

```ini
keybind = ctrl+v=paste_from_clipboard
keybind = ctrl+shift+v=unbind
```

第一行由 Ghostty 处理文本粘贴。第二行解除 Ghostty 的按键绑定，让 Pi 能收到组合键。图片粘贴还要在 Pi 里单独绑定。

## 重启后恢复窗口布局

我给桌面写的[会话恢复工具](https://github.com/jwu/dotfiles/commit/ece1d6a1892f089906635e6b99a6dfce0982948e)会记录允许恢复的应用和窗口布局。装好 [niri-session-mng](https://github.com/jwu/dotfiles/blob/main/docs/niri-session-mng.md) 后，可以先在当前桌面保存快照，查看快照内容，再预览恢复计划。

```sh
niri-session-mng save
niri-session-mng show
niri-session-mng restore --dry-run
```

预览不会打开窗口。真正执行 `niri-session-mng restore` 时，桌面最多只能留一个窗口，通常就是执行命令的终端。工具先启动 Ghostty，再启动其他应用，最后调整窗口位置和宽度。它无法找回进程内存里尚未保存的编辑内容。

这套配置放在[我的 dotfiles](https://github.com/jwu/dotfiles) 里。文件名以 `.tmpl` 结尾的文件是 chezmoi 模板。借用其中的设置时，先检查模板条件和按键调用的脚本。例如，单独复制 `Mod + Shift + Return` 的绑定，还需要安装它调用的 `niri-open-terminal-below`。
