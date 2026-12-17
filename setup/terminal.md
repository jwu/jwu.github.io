---
layout: page
lang: zh-CN
title: 我的终端配置
description: Ghostty 负责字体、复制和粘贴，Zsh 负责命令行。我用 zoxide 找目录，用 Starship 看主机和 Git 分支。
---

我在 Ghostty 里给 Pi 贴一段报错，按 `Ctrl+V`。要是报错出现在游戏窗口里，我截张图，按 `Ctrl+Shift+V`。

这两个快捷键得分开配。一个交给 Ghostty，另一个交给跑在里面的 Pi。

<h2 id="paste">谁来处理粘贴</h2>

```ini
copy-on-select = clipboard
clipboard-trim-trailing-spaces = true
keybind = ctrl+v=paste_from_clipboard
keybind = ctrl+shift+v=unbind
```

我把选中的文字直接放进系统剪贴板。复制终端里的一整行时，行尾常常多出一串空格，第二项顺手把它们去掉。

最后一行最容易让人看糊涂。明明想用这个键，怎么先写了个 `unbind`？

因为 Ghostty 自己就有粘贴功能。它先把按键用掉，里面的 Pi 就收不到了。解除 Ghostty 的绑定，再把 [Pi 的图片粘贴](/setup/pi/)绑到 `Ctrl+Shift+V`，这两个键就各管各的了。

这也有个代价。在终端里选中一段文字就会改写剪贴板。刚截完图，得先贴给 Pi，再去选别的文字。

## 英文和中文分开选字体

英文用 FiraMono Nerd Font。命令行提示符里有 Git 分支之类的图标，这套字体里就有。中文在 [Arch Linux](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/ghostty/config.ghostty) 上用 Sarasa Mono SC，在 [Mac](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/ghostty/config) 上用苹方。

两边都用 One Half Dark，光标设成闪烁的方块。我还在 `shell-integration-features` 里加了 `no-cursor`，免得 Ghostty 的 Shell 集成又把光标换成竖线。

## 换了目录，怎么知道自己在哪儿

在 [Zsh 配置](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_zshrc.tmpl)里，我让 zoxide 记住去过的目录。比如之前去过 Aseprite 的源码目录，以后输入 `z aseprite` 就能跳过去。有好几个目录都匹配时，用 `zi aseprite` 打开 fzf，自己选一次。

跳过去以后，我会先看一眼提示符。我的 [Starship 配置](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/starship.toml.tmpl)把当前目录、Git 分支和工作区状态放在第一行，第二行留给命令。路径再长，也不会把输入光标挤到屏幕最右边。

通过 SSH 登录时，提示符里还会多出主机名。几个窗口都开着同一份项目时，敲命令前瞄一眼，就知道自己正在哪台机器上。
