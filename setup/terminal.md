---
layout: page
lang: zh-CN
title: 我的终端配置
media_preview: true
blog: true
day_order: 1
date: "2026-12-18"
description: 我给 Ghostty 和 Starship 配了一套颜色，让 bat、Yazi 和 GitUI 也用上。再聊聊我日常怎么补全命令、查历史和找文件。
---

[![Ghostty 里的 Starship 提示符显示当前目录、Git 分支 feature/eyedropper 和工作区状态。下方是 git status、fd 的输出和一条灰色的命令提示。](/public/terminal/starship.webp)](/public/terminal/starship.webp)

这是我在 Mac 上用的 [Ghostty](https://ghostty.org/) 和 Zsh。我用 [Oh My Zsh](https://ohmyz.sh/) 配置命令补全，用 [Starship](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/starship.toml.tmpl) 做提示符。敲命令时，[zsh-autosuggestions](https://github.com/zsh-users/zsh-autosuggestions) 会根据历史记录给出灰色提示。找文件、查历史命令用 [fzf](https://github.com/junegunn/fzf)，跳目录用 [zoxide](https://github.com/ajeetdsouza/zoxide)。

## 装扮一个自己的终端

### 先给 Ghostty 定一套颜色

我喜欢 One Half Dark 的深灰底。打开终端，蓝色是目录，紫色是分支，黄色是 Git 状态。换到别的程序里，我也想尽量用同一套颜色。

这是我在 [`~/.config/ghostty/config`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/ghostty/config#L33-L58) 里改的几项。

```ini
theme = One Half Dark
background = 282c34
foreground = abb2bf
palette = 3=e5c07b
palette = 4=61afef
palette = 5=c678dd
palette = 11=e5c07b
palette = 12=61afef
palette = 13=c678dd
```

为什么同一个颜色要写两遍？拿蓝色来说，`4` 是普通蓝，`12` 是亮蓝。我把它们都设成 `61afef`，这样程序换用亮蓝时，目录名还是我选的那种蓝色。

<h3 id="font">字体和光标</h3>

```ini
font-family = FiraMono Nerd Font
font-family = PingFang SC
font-size = 16
cursor-style = block
cursor-style-blink = true
shell-integration-features = no-cursor,ssh-env,ssh-terminfo
```

英文和提示符里的分支图标用 FiraMono Nerd Font，中文在 Mac 上用苹方。在 [Arch Linux](https://github.com/jwu/dotfiles/blob/bfbed84bd07a8f21d8a1c86138aa124dfc82bbc1/dot_config/ghostty/config.ghostty) 上，我把字号调到 `13.5`，中文用 Sarasa Mono SC。

我喜欢闪烁的方块光标。这里的 `no-cursor` 是让 Ghostty 的 Shell 集成别再改光标形状。

### 用 Starship 配一个两行的提示符

项目目录一深，再加上 Git 分支名，一行就快占满了。我把这些信息都放在第一行，第二行只留一个 `❯`，每次敲命令都从左边开始。

[Zsh 启动时](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_zshrc.tmpl#L73)会执行 `eval "$(starship init zsh)"`。下面是我的 [`~/.config/starship.toml`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/starship.toml.tmpl) 里和提示符布局、颜色有关的几项。

```toml
format = """
$username$hostname$directory$git_branch$git_commit$git_status
$character"""

[character]
success_symbol = "[❯](bold #808080)"
error_symbol = "[❯](bold red)"

[directory]
style = "bold blue"

[git_branch]
style = "bold purple"

[git_status]
style = "bold yellow"
```

这里写的 `blue`、`purple` 和 `yellow`，用的就是刚才在 Ghostty 里配好的颜色。

[![Starship 用蓝色显示目录，紫色显示分支，黄色显示 Git 状态。第二条命令没找到结果，下一行的提示符变红。](/public/terminal/prompt.webp)](/public/terminal/prompt.webp)

看最后一行的红色 `❯`。上一条命令把 `Eyedropper` 少打了一个 `p`，`rg` 没搜到结果，连一行输出都没有。光看提示符，我就知道得回头检查一下。

### 让常用程序的配色跟着终端走

有些程序自己配了一套颜色。比如用 `bat` 看代码，我在 [`~/.zshrc`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_zshrc.tmpl#L109) 里加了一行，选了和 Ghostty 配色接近的 TwoDark。

```sh
export BAT_THEME="TwoDark"
```

[![Ghostty 里用 bat 查看吸管取色的 C++ 代码，TwoDark 主题用紫色显示关键字，红色显示函数名。](/public/terminal/bat.webp)](/public/terminal/bat.webp)

[Yazi 的主题](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/yazi/theme.toml)可以直接填色值。我把左下角的模式标签配成紫底深灰字。按 `v` 进入选择模式，底色就换成蓝色。

```toml
[mode]
normal_main = { fg = "#282c34", bg = "#c678dd", bold = true }
select_main = { fg = "#282c34", bg = "#61afef", bold = true }
```

[![Yazi 左侧是文件列表，右侧预览代码，左下角的普通模式标签是紫底深灰字。](/public/terminal/yazi.webp)](/public/terminal/yazi.webp)

[GitUI](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_config/gitui/theme.ron) 里我也用了同一个深灰色 `#282c34`。看左边选中的文件和底下那排快捷键，蓝底上面的字就是 Ghostty 的背景色。

[![GitUI 的选中行和底部快捷键用蓝底深灰字，右边显示文件改动。](/public/terminal/gitui.webp)](/public/terminal/gitui.webp)

## 我日常的终端操作

- [补全命令、找文件和查历史](#completion)　`Tab`、`→`、`Ctrl+T`、`Ctrl+R`
- [切换目录](#jump)　`z`、`zi`
- [列出文件](#list)　`ls`、`ll`、`la`、`lt`
- [找文件和搜内容](#find)　`fd`、`rg`、`fzf`、`yazi`
- [看文档和改代码](#edit)　`glow`、`nvim`
- [查看仓库](#project)　`git`、`gitui`、`hunk`
- [跑任务](#tasks)　`just`
- [和 AI 一起干活](#agents)　`pi`、`hc`

## 这些命令怎么用

<h3 id="completion">补全命令、找文件和查历史（Tab，→，Ctrl+T，Ctrl+R）</h3>

**只记得命令的开头，按 `Tab`。** 比如我打到 `git chec`，按一下 `Tab`，Zsh 先补上几个候选项共有的 `k`。再按一下，下面就列出了 `checkout`、`check-ignore` 等子命令，右边还带着用途说明。

{% include terminal-demo.html clip="complete" height="600" label="输入 git chec，按两次 Tab 看补全选项" %}

**以前敲过的长命令，按 `→` 接着用。** 开头那张图里，最后一行我只打了 `rg -n Eye`。后面灰色的部分是 [zsh-autosuggestions](https://github.com/zsh-users/zsh-autosuggestions) 从历史记录里找出来的。按一下 `→` 接受整条建议，还可以接着改，回车才会执行。

{% include terminal-demo.html clip="suggest" height="496" label="输入 rg -n Eye 后按右方向键接受整条历史建议" %}

**想打开一个文件，按 `Ctrl+T`。** 比如我要改吸管取色的代码，先敲 `nvim` 和一个空格，再按 `Ctrl+T` 调出 [fzf](https://github.com/junegunn/fzf)。输入 `cmd_eye`，用方向键选中第二行的 `.cpp` 文件。

{% include terminal-demo.html clip="filepick" height="872" label="在 nvim 后按 Ctrl+T，搜索 cmd_eye 并选中源文件，把路径填回命令行" %}

第一次回车，fzf 把路径填回命令行，变成 `nvim src/app/commands/cmd_eyedropper.cpp`。再按一次回车，Neovim 才会打开文件。

**忘了命令怎么开头，按 `Ctrl+R`。** 我只记得搜过 `eyedropper`，输入这个词，就能同时找到之前用 `fd` 找文件和用 `rg` 搜代码的两条命令。

{% include terminal-demo.html clip="recall" height="704" label="按 Ctrl+R 搜索 eyedropper，选中上次用过的 rg 命令" %}

这两个快捷键都来自 fzf 的 Zsh 集成。我在 [`.zshrc`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_zshrc.tmpl#L72-L89) 里用 `source <(fzf --zsh)` 加载它。历史提示由 `zsh-autosuggestions` 单独提供。

<h3 id="jump">切换目录（z，zi）</h3>

回到 Aseprite 的源码目录，我只敲 `z aseprite`。哪怕现在离 `~/src/aseprite` 隔了好几层目录，也不用把路径从头敲一遍。

{% include terminal-demo.html clip="jump" height="520" label="从工作目录输入 z aseprite，直接跳到源码仓库" %}

`z` 和 `zi` 都是 [zoxide](https://github.com/ajeetdsouza/zoxide) 提供的。我在 [`.zshrc`](https://github.com/jwu/dotfiles/blob/c1ab9973d28f9783f6638816bff6251d863ed14a/dot_zshrc.tmpl#L74) 里加了 `eval "$(zoxide init zsh)"`，之后每次切换目录，zoxide 都会记上一笔。

有好几个目录都匹配 `aseprite` 时，`z` 会根据我去过几次、上次是什么时候去的，挑一个最可能的。想自己选，就敲 `zi aseprite`，在 fzf 里选中目录，回车跳过去。

{% include terminal-demo.html clip="pick" height="672" label="用 zi aseprite 列出三个同名目录，选中第二个并跳转" %}

<h3 id="list">列出文件（ls，ll，la，lt）</h3>

我敲的 `ls` 其实是 [eza](https://github.com/eza-community/eza)。这四个别名都写在 `~/.zshrc` 里。

```sh
alias ls='eza'
alias ll='eza -lh --icons'
alias la='eza -lah --icons'
alias lt='eza --icons --tree'
```

`ls` 看目录里有什么，`ll` 多看一眼文件大小和修改时间。找 `.gitignore` 这样的隐藏文件就用 `la`。想看目录结构时，我会敲 `lt -L 2`，只展开两层，免得整个项目刷满屏幕。

{% include terminal-demo.html clip="listing" height="840" label="对比 ls 和 lt -L 2 列出的文件与目录树" %}

<h3 id="find">找文件和搜内容（fd，rg，fzf，yazi）</h3>

拿 Aseprite 的吸管取色功能举个例子。记得文件名、记得一段代码，或者只知道大概在哪个目录，我会用三种不同的找法。

**记得文件名，用 [fd](https://github.com/sharkdp/fd)。** 敲 `fd -i eyedropper`，找出名字里带 `eyedropper` 的文件。`-i` 表示忽略大小写。这里找到了两个文件，一个是 `.cpp`，另一个是 `.h`。

{% include terminal-demo.html clip="fd" height="568" label="用 fd 按文件名查找 eyedropper，找到吸管工具的源文件和头文件" %}

**记得代码里的名字，用 [rg](https://github.com/BurntSushi/ripgrep)。** 我想知道哪里用到了 `EyedropperChannel::COLOR_ALPHA`，就敲 `rg -n EyedropperChannel::COLOR_ALPHA`。`-n` 让搜索结果带上行号。这次除了 C++ 代码，还搜到了 `data/pref.xml` 里的默认值。

{% include terminal-demo.html clip="rg" height="672" label="用 rg 搜索 EyedropperChannel::COLOR_ALPHA，查看 C++ 和 XML 中匹配的两行" %}

**想边找边看，用 [Yazi](https://yazi-rs.github.io/)。** 敲 `yazi src/app/commands` 打开目录，按 `/` 输入 `eyedropper`，回车。左边的文件列表里，匹配的部分会高亮。按 `↓` 和 `↑` 在 `.cpp` 和 `.h` 之间切换，右边就能对照着看代码。

{% include terminal-demo.html clip="browse" height="872" label="在 Yazi 里用斜杠查找 eyedropper，再用上下方向键切换源文件和头文件的预览" %}

只记得文件名里的几个字母时，也可以把 `fd` 和 `fzf` 连起来用。敲 `fd -t f | fzf`，边打字边筛选，回车就能拿到选中的文件路径。

<h3 id="edit">看文档和改代码（glow，nvim）</h3>

看项目说明，我敲 `glow R`，按 `→` 接受历史提示，再回车。[Glow](https://github.com/charmbracelet/glow) 就把 `README.md` 里的标题、列表和代码块都排版好了。要改其中一段，就用 `nvim README.md` 打开[我的 Neovim](/wiki/neovim/)。

{% include terminal-demo.html clip="glow" height="872" label="输入 glow R，按右方向键接受历史提示，回车查看 README.md" %}

<h3 id="project">查看仓库（git，gitui，hunk）</h3>

用 `git status -sb` 看当前分支和改过的文件。只改了几行，敲 `git diff` 就能看清楚。

**提交前，我用 GitUI 做最后一遍检查。** 敲 `gitui`，用方向键逐个选中左边的文件，对照右边的改动，看看有没有漏掉什么，或者混进了跟这次提交无关的修改。

{% include terminal-demo.html clip="repo" height="872" label="在 GitUI 的文件列表里切换，查看右侧的改动" %}

**和 AI 一起写代码时，我会开两个终端。** 一边和 AI 聊怎么改，另一边开着 `hunk diff` 看它具体改了哪几行。发现哪里跟我想的不一样，当场就能指出来。

比如下面这个取色函数，改完以后多返回了一个 `alpha` 值。我按 `2` 把新旧代码左右排开，再按 `.` 跳到测试文件，看看测试有没有跟着改。

{% include terminal-demo.html clip="hunk" height="786" label="运行 hunk diff，按 2 左右对照代码，用句点和逗号在取色函数和测试文件之间跳转，再按 1 回到单栏" %}

按 `,` 回到上一个文件，按 `1` 切回单栏。想直接用分栏打开，就敲 `hunk diff --mode split`。

<h3 id="tasks">跑任务（just）</h3>

遇到带 `justfile` 的项目，我先敲 `just --list` 看有哪些任务。比如列表里有 `test`，就可以敲 `just test` 跑测试。具体跑哪条命令，得看项目的 `justfile`。

{% include terminal-demo.html clip="task" height="824" label="在示例项目中用 just --list 查看任务，再用 just test 运行测试" %}

<h3 id="agents">和 AI 一起干活（pi，hc）</h3>

进到项目目录，敲 `pi` 启动 Pi。如果另一个 Herdr 终端正在跑测试，我可以用 `hc read t7 --lines 100` 看它当前的屏幕，再往前多看 100 行历史输出。这里的 `t7` 换成那个终端的地址。

想看我怎么用 Pi 查找之前的对话、用 Herdr 跟进多个 Agent 的进度，可以接着读[我的 Pi 配置](/setup/pi/)和[我的 Herdr 配置](/setup/herdr/)。
