---
layout: page
lang: zh-CN
title: 我的 Herdr 配置
description: 我给 Herdr 配了两个侧栏面板，用 Spaces 看项目，用 Agents 找会话，再从面板标题复制终端地址。
---

几个项目同时跑着，每个项目里又开了好几个 Pi。想知道哪台机器正在编译，我会先找项目。想知道刚才让 Pi 查的那个问题有结果了没有，我更想直接找那次对话。

所以我给 Herdr App 做了两个侧栏面板，上面是 Spaces，下面是 Agents。

## 我把什么放进了侧栏

**Spaces** 按机器列出工作区。我把 CPU 曲线和内存占用放在机器名旁边，把 Git 分支、上游和改动状态放在项目名旁边。比如同时开着同一个仓库的两个工作树，光看仓库名分不清，看到分支就知道该进哪一个了。

**Agents** 里能看到会话状态、工作目录和 Git 信息。主会话派出去的子任务可以展开看。有些结果我已经扫过一眼，眼下又没空细看，就把它标回未读，等手头的事做完再回来。

两个面板都在 [herdr-sidebar-mods](https://github.com/jwu/herdr-sidebar-mods) 里，仓库里有[工作区面板](https://github.com/jwu/herdr-sidebar-mods/blob/main/docs/spaces.webp)和[会话面板](https://github.com/jwu/herdr-sidebar-mods/blob/main/docs/agents.webp)的截图。

## 给每个终端一个能复制的地址

假设我在一个终端里跑测试，另一个终端里开着 Pi。测试失败了，怎么让 Pi 看到刚才的输出？

我在窗格标题里放了程序图标、名字、工作目录和 Herdr Core 的终端编号。点一下编号就能复制完整地址。远程终端的地址里还带着机器名。

比如测试跑在本机的 `t7`，用下面这条命令就能读到它最近的 100 行输出。

```sh
hc read t7 --lines 100
```

我也可以把地址交给 Pi，让它自己去看。要是输出里缺了最早的报错，再往前多读几行就行。

## 为什么要复制一份布局

Herdr App 启动时会重写内置布局。我把 `main` 复制成了 [main-mine.json](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/herdr-app/layouts/main-mine.json)，再把里面的两个侧栏模块换成 `sidebar-spaces` 和 `sidebar-agents`。左下角留给当前工作区的机器、分支和设置入口。

布局跟着 dotfiles 走。至于这台机器现在选中了哪份布局，Herdr App 会记在本机的 `shared.json` 里。换台机器时，我只同步布局文件，保留那台机器自己的选择。

想试试让 Pi 把工作分给几个独立终端，可以跟着[我怎么配置 Pi + Herdr](/wiki/pi-herdr/)里的例子跑一次。
