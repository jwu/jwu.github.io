---
layout: page
lang: zh-CN
title: 用 ArchLinux 帮你的老机器秒变 AI 专用机
media_preview: true
blog: true
day_order: 2
date: "2026-12-18"
description: 我想把手头的旧电脑用作 AI 主机。为什么没直接装 Omarchy，而是自己在 Arch Linux 上配了 niri 和 Waybar？
---

我手头有不少旧电脑，一直闲着挺可惜的。我想，干脆把它们都用起来，给 AI 当主机。于是我在 Arch Linux 上配了一套 niri 和 Waybar，让这些老机器重获新生。

{% include arch-video.html clip="desktop" label="按 Mod 加空格启动 Fuzzel，输入 chrome 并回车。Chrome 从右边滑入，Neovim 保持原宽。向左切回终端，再展开总览，切到 Blender 所在的工作区" %}

以上是我的 ArchLinux + Niri + WayBar 的实机演示。

- [`~/.config/niri/config.kdl`](https://github.com/jwu/dotfiles/blob/bfbed84bd07a8f21d8a1c86138aa124dfc82bbc1/dot_config/niri/config.kdl.tmpl)：设置窗口布局、快捷键和触控板手感。
- [`~/.config/waybar/config.jsonc`](https://github.com/jwu/dotfiles/blob/bfbed84bd07a8f21d8a1c86138aa124dfc82bbc1/dot_config/waybar/config.jsonc)：选择任务栏显示哪些模块，安排它们的位置。
- [`~/.config/waybar/modules.json`](https://github.com/jwu/dotfiles/blob/bfbed84bd07a8f21d8a1c86138aa124dfc82bbc1/dot_config/waybar/modules.json.tmpl)：设置窗口小地图的显示方式和鼠标按键。
- [`~/.config/waybar/style.css`](https://github.com/jwu/dotfiles/blob/bfbed84bd07a8f21d8a1c86138aa124dfc82bbc1/dot_config/waybar/style.css)：调整任务栏的字体、间距和窗口状态配色。
- [`github.com/jwu/waybar-niri-windows`](https://github.com/jwu/waybar-niri-windows/tree/3f304727da6d42eaa567db14553165c328785fe8)：我维护的 Waybar 模块，用小方块显示窗口位置和忙闲状态。

上面列的是我电脑上的实际路径。点开链接后，文件名带 `.tmpl` 的是 [chezmoi](https://www.chezmoi.io/) 模板。

## 为什么不直接装 Omarchy？

[Omarchy](https://omarchy.org/) 对我来说太重了。给这些老机器配桌面，我只需要一个窗口管理器和一条任务栏。

既然是给 AI 用的机器，为什么还要装桌面？因为有时候我也想和 AI 共用这台电脑。比如 AI 在一个终端里跑测试，我在旁边开个编辑器看看它刚改的代码。抬头扫一眼任务栏，还能知道哪个终端在忙。

至于窗口管理器，Omarchy 用的是 Hyprland。单就平铺窗口这件事，我觉得 [niri](https://github.com/niri-wm/niri) 做得更好。我最喜欢的一点是，哪怕屏幕已经排满了，新开一个窗口也不会把原来的窗口挤窄。

## 如何管理窗口

{% include arch-video.html clip="scroll" label="在同一个工作区从三列开到五列，向左滚回第一列，再向右找到第五列" %}

我把默认列宽设成了屏幕的三分之一。前三列刚好排满一屏，第四列放哪儿？**接着往右排。** niri 的平铺布局可以一直横向延伸。

留意左边那个带 Arch Linux 标志的终端。第四列一打开，它就滑出了屏幕。往左滚，终端还在原来的位置。我查了一下，开到第五列时，每列依然是 527 像素宽。

{% include arch-video.html clip="workspace" label="用 Mod 加 PageDown 切到下一个工作区，再用 Mod 加 PageUp 回来" %}

要是我想让 AI 在上面跑测试，自己另外找个地方写代码，就按 `Mod+PageDown` 切到下面的工作区。想看测试结果了，按 `Mod+PageUp` 回来。上面那排窗口怎么摆的，回来还是什么样。

## 如何移动窗口

我给移动窗口的快捷键都加了 `Ctrl`。至于是挪一个窗口，还是把整列一起搬走，就看接下来按哪个键。

{% include arch-video.html clip="brackets" label="用左右方括号把右侧终端并入左列，再向右拆成独立的一列" %}

**合并和拆分。** 我想一边改配置，一边看快捷键，就选中最右边的终端，按 `Ctrl+Mod+[` 把它并到左边的编辑器下方。按 `Ctrl+Mod+]`，它又会单独占一列。方括号决定往哪边挪，当前列只有一个窗口时就并入相邻列，有多个窗口时就把选中的那个拆出来。

{% include arch-video.html clip="vertical" label="用上下方向键交换同一列里编辑器和终端的位置" %}

**上下换位。** 终端和编辑器叠在同一列时，按 `Ctrl+Mod+Up`，终端就从编辑器下方移到了上方。再按 `Ctrl+Mod+Down` 把它移回来。

{% include arch-video.html clip="horizontal" label="用左右方向键把编辑器和终端整列移到左边，再移回右边" %}

**左右移动。** 换成 `Ctrl+Mod+Left` 和 `Ctrl+Mod+Right`，移动的就是整列。编辑器和终端一起往左、往右走，上下顺序不变。

{% include arch-video.html clip="carry" label="把当前列移到下一个工作区，对照两份配置后再整列移回" %}

**跨工作区移动。** 要和下面工作区里打开的另一份配置对照，我就按 `Ctrl+Mod+PageDown`，把这一列带到下面去。看完按 `Ctrl+Mod+PageUp`，两个窗口一起回来。

## 我给 Waybar 加了一张窗口小地图

[![完整的 niri 桌面。黄色箭头指向屏幕右上角 Waybar 里的五个小方块，紧挨着电源图标。](/public/arch/location.webp)](/public/arch/location.webp)

我在 [Waybar](https://github.com/Alexays/Waybar) 右上角放了自己维护的 [waybar-niri-windows](https://github.com/jwu/waybar-niri-windows)。这张图里，屏幕上只能看见三列窗口，小地图里却能数出五列。

[![左图三个窗口并排，右图中间一列上下各有一个窗口。](/public/arch-waybar.webp)](/public/arch-waybar.webp)

一个方块对应一个窗口。左键点一下就能切过去，中键点一下就能关掉。

[![两张 Waybar 截图中，第四个方块从黄色变成绿色。蓝色表示当前窗口，灰色表示空闲，绿、黄、红表示 CPU 占用从低到高。](/public/arch/activity.webp)](/public/arch/activity.webp)

哪个终端在忙，看颜色就知道了。图里第四个方块从黄变绿，说明 CPU 占用降了。

录屏用的是独立的 niri 会话，字幕标出脚本操作对应的快捷键。

## 老机器上踩过的几个坑

这次录屏用的是一台 2017 款 MacBook Pro。真要把它用起来，还得解决几个硬件问题。

- **外接键盘。** 这台 MacBook Pro 用 Touch Bar 代替了整排功能键。我装 Arch Linux 时没找到能用的 Touch Bar 驱动，想按 `F1` 到 `F12`，只好接一把带实体功能键的键盘。
- **Wi-Fi 网卡。** 这台机器内置的是博通 BCM43602。最后我还是另外买了一块 Realtek 的 USB 无线网卡。打算翻出旧电脑装 Arch Linux 的话，先查查内置网卡的型号，免得装到一半才发现连不上网。

### 触控板的手感

同一块触控板，换了系统，手感差得还挺远。我照着在 macOS 上用惯的方式，调了一遍 [niri 的触控板设置](https://github.com/jwu/dotfiles/blob/bfbed84bd07a8f21d8a1c86138aa124dfc82bbc1/dot_config/niri/config.kdl.tmpl#L28-L61)。

```kdl
input {
    touchpad {
        tap
        dwt
        drag true
        drag-lock
        natural-scroll
        scroll-factor horizontal=1.0 vertical=0.85
        click-method "clickfinger"
        tap-button-map "left-right-middle"
        accel-profile "adaptive"
        accel-speed -0.05
        middle-emulation
    }
}
```

我开了轻点、拖移锁定和双指自然滚动，把纵向滚动速度降到默认的 85%。指针加速选了 `adaptive`，慢慢挪手指时方便把光标停在两个字之间，快速一划又能移到屏幕另一头。

**折腾了这么一圈，也只是勉强有了 Mac 触控板最基本的手感。** 拿双指滚动来说，手指离开后，页面能不能顺势再滑一段，还得看应用。`scroll-factor` 只能调快慢，调不出惯性。

手感之外，这台机器的触控板偶尔还会失灵。起初是在睡眠唤醒后，后来发现即使电脑一直开着也会碰到。我写了个[脚本](https://github.com/jwu/dotfiles/blob/bfbed84bd07a8f21d8a1c86138aa124dfc82bbc1/docs/suspend.md#L70-L94)，检测到连续报错就自动重新绑定驱动。
