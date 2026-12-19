---
layout: page
lang: zh-CN
title: 我的 Herdr 配置
media_preview: true
description: 我给 Herdr 做了两个侧栏面板，按项目找终端，按状态找 Agent。点一下窗格标题里的终端编号，就能让 Pi 自己去读另一个终端的日志。
---

写博客的时候，我会开两个终端，一个跑本地预览，另一个开 [Pi](/setup/pi/)。要是文章里有张图没显示，我就可以把预览终端的编号告诉 Pi。

> 读一下 `t1` 的日志，为什么 Pi 这篇文章的图没显示？

`t1` 是什么？看图里上方的窗格，「博客预览」旁边有个小小的 `t1`。这是 Herdr 给这个终端的编号。下面跑 Pi 的终端是 `t2`。

[![Herdr 里的「写博客」工作区。上方的 t1 运行预览服务，下方的 Pi 在 t2 里读取 t1 的请求日志，找到了返回 404 的图片。](/public/herdr/overview.webp)](/public/herdr/overview.webp)

[Herdr](https://herdr.dev/) 分成两部分。Herdr App 是图里的桌面窗口，管工作区、标签页和窗格。Herdr Core 负责运行终端，命令行工具叫 `hc`。Pi 在 `t2` 里执行一条 `hc read`，就能读到 `t1` 的输出。

我试着退出 Herdr App，又请求了一次文章页面，预览服务照样返回了 `200`。重新打开窗口，两个终端都还在，`t1` 里多了一条刚才的请求记录。

**我的配置文件**

我用 [chezmoi](https://www.chezmoi.io/) 管理 [`~/.config/herdr-app/`](https://github.com/jwu/dotfiles/tree/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/herdr-app) 下的几份文件。

- [`settings.json`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/herdr-app/settings.json.tmpl) 设置界面字体、终端字体、字号和主题。
- [`themes/one-half-dark.json`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/herdr-app/themes/one-half-dark.json) 给终端、侧栏、标签页和菜单配色。
- [`layouts/main-mine.json`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/herdr-app/layouts/main-mine.json) 决定窗口分成哪几块，每块用哪个模块。

**我写的界面模块**

Herdr 把这些模块叫作 Mod。前四个放在 [jwu/herdr-sidebar-mods](https://github.com/jwu/herdr-sidebar-mods) 里，最后一个跟着 dotfiles 走。

- [`sidebar-spaces`](https://github.com/jwu/herdr-sidebar-mods/tree/2fe12d949a443af9715c6823953cdb7346fb55ae/mods/sidebar-spaces) 按机器列出工作区，显示 CPU、内存、Git 分支和监听端口。
- [`sidebar-agents`](https://github.com/jwu/herdr-sidebar-mods/tree/2fe12d949a443af9715c6823953cdb7346fb55ae/mods/sidebar-agents) 按状态列出 Agent，展开主会话还能看到它派出去的子 Agent。
- [`sheet-tabs-mine`](https://github.com/jwu/herdr-sidebar-mods/tree/2fe12d949a443af9715c6823953cdb7346fb55ae/mods/sheet-tabs-mine) 在标签页上显示 Agent 的运行状态，记住每个工作区打开的侧面板。
- [`pane-header`](https://github.com/jwu/herdr-sidebar-mods/tree/2fe12d949a443af9715c6823953cdb7346fb55ae/mods/pane-header) 在窗格标题里显示程序图标、名字、终端编号和工作目录。
- [`sidebar-workspace-status`](https://github.com/jwu/dotfiles/tree/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/herdr-app/mods/sidebar-workspace-status) 在左下角显示当前工作区所在的机器和 Git 分支，旁边的齿轮用来打开设置。

## 定制自己的 Herdr 界面

### 窗口怎么分，里面放什么

想换掉左边的工作区列表，改一下布局文件就行。想让列表里多显示一个端口号，就去改这个模块的 JavaScript。保存文件，窗口就跟着变了。

内置的 `main` 布局每次启动都会重写，所以我先复制了一份，取名 `main-mine`。下面是[布局文件里放工作区列表的那一块](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/herdr-app/layouts/main-mine.json#L29-L38)。

```json
{
  "id": "spaces",
  "type": "block",
  "content": { "mod": "sidebar-spaces" },
  "size": { "weight": 1 },
  "min": 90
}
```

`spaces` 是这块区域的名字。`content.mod` 指向 `sidebar-spaces`，Herdr 就去加载 `mods/sidebar-spaces/` 下的模块。我把下面的 `agents` 也换成了 `sidebar-agents`。两块的 `weight` 都是 `1`，平分侧栏里剩下的高度。

想试试这两个面板，可以照着[仓库里的安装说明](https://github.com/jwu/herdr-sidebar-mods/blob/2fe12d949a443af9715c6823953cdb7346fb55ae/README.md#ready-to-use-layout)复制现成的布局、主题和四个模块。仓库里的布局用内置的机器菜单，我在 dotfiles 里那份换成了自己的左下角状态栏。

### 让 Herdr 和 Ghostty 用同一套配色

我把 [Ghostty 的 One Half Dark 配色](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/ghostty/config.ghostty#L44-L45)搬到了 Herdr。终端背景用 `#282c34`，前景用 `#abb2bf`。侧栏和标签栏的底色稍微深一点，用 `#21252b`。选中的标签页和终端连在一起，分屏以后，蓝色边框标出当前输入落在哪个窗格。

终端字体都用 FiraMono Nerd Font。界面里的中文跟着系统走，macOS 用苹方，Linux 用 Noto Sans CJK SC，Windows 用微软雅黑。我把这几个差别写进了[同一份模板](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/herdr-app/settings.json.tmpl#L9-L20)。

## 为什么侧栏里要放两份列表

几个项目同时跑着，每个项目里又开了好几个 Pi。想知道哪台机器正在编译，我会先找项目。想知道刚才让 Pi 查的那个问题有结果了没有，我更想直接找那次对话。

我把两个面板的截图并排放在下面。实际用的时候，**Spaces** 在上，**Agents** 在下。

[![左边是按机器分组的 Spaces，可以看到项目、分支和端口。右边是按状态分组的 Agents，展开后能看到 pi-test 和 pi-test2 两个子终端。](/public/herdr/sidebar.webp)](/public/herdr/sidebar.webp)

### 在 Spaces 里找项目

看左图，`Local` 和 `macbook-m5` 上各有一个 `dwbonk`，两边都在 `dev` 分支。本机这个下面还有两个蓝色的数字，`8767` 和 `44438`。这是这个工作区里的程序正在监听的端口。

如果跑的是本地网页服务，点一下端口就能用浏览器打开。远程机器上的 `localhost` 指的是远端自己，所以点远程端口时，我让它把主机名和端口一起复制到剪贴板。

我在这台 Mac 的 `~/.config/herdr-app/keys.json` 里给 `main-mine` 单独配了 `Ctrl+1` 到 `Ctrl+9`。下面摘了前两项。

```json
{
  "layout:main-mine": {
    "ctrl-1": "sidebar-spaces.pick1",
    "ctrl-2": "sidebar-spaces.pick2"
  }
}
```

为什么不直接用内置的 `space.select:2`？我可以拖动机器名给侧栏排序，Herdr Core 里的工作区顺序却没变。`sidebar-spaces.pick2` 会[按侧栏当前的显示顺序找工作区](https://github.com/jwu/herdr-sidebar-mods/blob/2fe12d949a443af9715c6823953cdb7346fb55ae/mods/sidebar-spaces/main.js#L807-L812)。这样，按 `Ctrl+2` 选中的就是眼前第二个工作区。

### 在 Agents 里找对话

Pi 有问题要问我，会出现在 **Needs you** 里。干完活的在 **Done**，还在跑的在 **Working**。如果主 Agent 把活分给了几个子 Agent，展开这一行就能分别进去看。

有时候我点进去扫了一眼，发现 Pi 给的改动得花点时间细看。等会话空闲下来，把鼠标移到这一行，点一下划了斜线的眼睛，它就进了 **Unread**。等我腾出手来，再从这里接着看。要是我直接发了下一条消息，新一轮对话开始时，未读标记也会清掉。

### 在标签页和窗格之间切换

侧栏可以用 `Cmd+B` 收起来。我给标签页也加了[状态提示](https://github.com/jwu/herdr-sidebar-mods/blob/2fe12d949a443af9715c6823953cdb7346fb55ae/mods/sheet-tabs-mine/main.js#L235-L236)，Pi 干活时有个转动的圆环，等我回答或干完活时会显示不同颜色的圆点。

在我这台 Mac 上，切工作区和切标签页的按键只差一个修饰键。

- `Ctrl+2` 切到侧栏里第二个可见的工作区，`Cmd+2` 切到当前工作区的第二个标签页。
- `Cmd+D` 在右边新开窗格，`Cmd+Shift+D` 在下边新开窗格。
- `Cmd+Option+方向键` 把焦点移到相邻窗格。
- `Cmd+Shift+Enter` 放大当前窗格，再按一次恢复分屏。

## 把终端地址交给 Pi

我在博客副本里故意少放了一张图片。开头那张截图里，Pi 要靠预览服务的日志找出少了哪一张。

[![「写博客」下面的 4018 是预览端口。「博客预览」旁的 t1 和 Pi 旁的 t2 是两个终端的编号。](/public/herdr/addresses.webp)](/public/herdr/addresses.webp)

点一下 `4018` 可以打开预览。点一下「博客预览」旁边的 `t1`，复制的就是终端地址。远程终端的标题里也只显示短编号，[复制出来的地址还带着机器名](https://github.com/jwu/herdr-sidebar-mods/blob/2fe12d949a443af9715c6823953cdb7346fb55ae/mods/pane-header/main.js#L120-L128)。

有了地址，Pi 就可以在自己的终端里执行这条命令。

```sh
hc read t1 --lines 100 | rg 'GET '
```

`hc read` 读出 `t1` 当前屏幕上的内容，`--lines 100` 再往前多取 100 行历史记录。用 `rg` 筛出 GET 请求，Pi 读到了这两行。

```text
127.0.0.1 - - [19/Dec/2026 02:07:12] "GET /setup/pi/ HTTP/1.1" 200 -
127.0.0.1 - - [19/Dec/2026 02:07:12] "GET /public/pi/overview.webp HTTP/1.1" 404 -
```

文章页面能打开，找不到的是 `public/pi/overview.webp`。我把这张图放回预览目录，再请求一次，返回码就从 `404` 变成了 `200`。

如果另一个终端里跑的也是 Pi，装上 [jwu/pi-herdr-agents](https://github.com/jwu/pi-herdr-agents) 以后，两个 Agent 还可以互相发消息。我在[我的 Pi 配置](/setup/pi/)里演示了 `scout` 怎么把查到的文章清单发回来。想自己试一次，可以跟着[我怎么配置 Pi + Herdr](/wiki/pi-herdr/)里的例子，让两个子 Agent 分头查一个 Godot 项目。
