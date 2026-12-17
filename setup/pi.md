---
layout: page
lang: zh-CN
title: 我的 Pi 配置
description: 我用全屏模式搜索对话，给 Pi 指定文件，再用任务列表和 Git 分别核对进度和改动。
---

在终端里和 [Pi](https://pi.dev/) 一起排查问题，聊到一半，我经常还想回头看看最早那条报错。尤其是同一条命令跑了好几次，最后一次报的错，可能已经和第一次不一样了。

## 在对话里找报错

我给 Pi 开了全屏模式。下面是我的 `settings.json` 里和界面有关的几项。

```json
{
  "theme": "one-dark",
  "tuiMode": "fullscreen",
  "quietStartup": true
}
```

`quietStartup` 收起启动时的提示，打开 Pi 就能开始输入。配色用 One Dark，和我的 [Neovim](/wiki/neovim/) 一样。

全屏模式下，Pi 自己管理对话的滚动。我把 `Ctrl+F` 绑给了对话搜索。输入报错里的一小段，按回车看下一处，按 `Shift+Enter` 往回找。看完按 `Esc`，就能接着写刚才的提示词。

```json
{
  "tui.altScreen.search": "ctrl+f",
  "app.clipboard.pasteImage": "ctrl+shift+v"
}
```

这两行放在 [keybindings.json](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/keybindings.json) 里。第二行用来贴截图，还得让[终端把这个按键传给 Pi](/setup/terminal/#paste)。

## 我知道该看哪个文件时

比如要改这个博客的列表，我知道入口在 `wiki/index.html`。这时我会在输入框里打 `@`，接着输入目录名和文件名的一部分，从候选里选中它。

我的 [pi-config](https://github.com/jwu/pi-config) 里有个 `fuzzy-at` 扩展，能跨目录模糊匹配。项目里往往有好几个 `index.html`，带上 `wiki` 就好找多了。

## 做完了什么，改动了什么

拿博客里的视频预览来说，能在正文里播放、放大后能接着播放，是两件可以分别验证的事。我用 [pi-tasks](https://github.com/jwu/pi-tasks) 记下这些要求。要是放大后视频又从头播了，就把原来的任务重新打开，接着改。

想知道 Pi 为此动了哪些文件，我看 [pi-filechanges](https://github.com/jwu/pi-filechanges)。它只记录 Pi 用 `edit` 和 `write` 改的文件。像重新编码视频这种操作，跑一条 FFmpeg 命令就能换掉整个文件，列表里却不会有记录。

所以提交前我还要看一遍 Git。

```sh
git status --short
git diff --stat
git diff
```

第一条能看到还没加入 Git 的新文件。后两条看未暂存的改动，视频有没有换对，还得打开页面播一遍。

我把这些扩展写进了 [Pi 的初始配置模板](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/private_dot_pi/private_agent/create_settings.json.tmpl)。想知道为什么我把文件撤销功能删了，可以看[我的 Pi 插件](/wiki/pi-plugins/)。
