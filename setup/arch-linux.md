---
layout: page
lang: zh-CN
title: 我的 Arch Linux 桌面
description: 我用 niri 安排窗口，限制鼠标引起的滚动，再用 Waybar 看哪个终端正在编译。
---

我在 Arch Linux 上用 [niri](https://github.com/niri-wm/niri)。写游戏时，编辑器、终端和游戏窗口经常要同时看。再开一个浏览器查文档，我希望前三个窗口还能保持原来的大小。

niri 把窗口排成一列一列。新开一列，原来的窗口就往旁边挪。屏幕装不下了，再左右滚动。

## 新窗口占多宽

我把默认列宽设成了屏幕的三分之一。看日志时够用，读一行很长的 C++ 代码就有点挤了。

```kdl
preset-column-widths {
    proportion 0.33333
    proportion 0.5
    proportion 0.66667
    proportion 1.0
}
default-column-width { proportion 0.33333; }
```

按 `Mod+R` 就能在这四档宽度之间切换。要是多按了一次，按 `Mod+Shift+R` 退回上一档。

有时我想在编辑器下面开个终端，跑完一条命令就关掉。按 `Mod+Return` 会打开一个新的 Ghostty 窗口。我另外给 `Mod+Shift+Return` 绑了一个[小脚本](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_local/bin/executable_niri-open-terminal-below)，把新终端放到当前窗口下方。这样右边的游戏窗口还留在原处。

## 鼠标移过去，桌面要不要跟着滚

我喜欢把鼠标移到哪个窗口，就在哪个窗口里打字。麻烦在于，屏幕边缘有时只露出下一列的一小截。鼠标稍微挪过头，整个桌面就跟着滚了过去。

```kdl
input {
    focus-follows-mouse max-scroll-amount="25%"
    warp-mouse-to-focus
}
```

`max-scroll-amount` 给这次滚动设了个上限。切过去需要滚动超过工作区宽度的四分之一，niri 就不跟着鼠标切换焦点。真想去那一列，我会按 `Mod+Right`。

`warp-mouse-to-focus` 管的是反过来的情况。我用键盘切换了窗口，指针也跟过去。接下来用滚轮翻代码，鼠标就在编辑器里。

## 哪个终端在忙

光看终端进程的 CPU 占用，很难判断里面的编译跑得怎么样。真正吃 CPU 的往往是它启动的编译器。

我在 Waybar 上用[自己维护的窗口列表](https://github.com/jwu/waybar-niri-windows)，从 niri 给的窗口进程号往下找，把子进程也算进去。几个终端同时开着，扫一眼状态栏就能知道哪个还在忙。

[完整的 niri 配置](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/niri/config.kdl.tmpl)里还有工作区和多显示器的按键。至于 Waybar 崩溃后，我写的守护脚本怎么在一分钟里把它重启了 232 次，另有一篇[排障记录](/wiki/arch-linux/)。
