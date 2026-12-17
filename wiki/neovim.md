---
layout: page
lang: zh-CN
title: 我的 Neovim 配置
description: 我用 One Dark 配色，用 blink.cmp 补全代码。搜索、窗口切换和临时高亮，我写了几个自己的插件。
blog: true
day_order: 2
date: "2026-12-17"
---

我的 Neovim 配置放在 [dotfiles 的 `init.lua`](https://github.com/jwu/dotfiles/blob/d23343d194f34ac149911a86320514942b8b2719/dot_config/nvim/init.lua) 里。插件由 [lazy.nvim](https://github.com/folke/lazy.nvim) 管理。算上它自己和各个插件的依赖，这份配置一共用了 35 个插件。

[![Neovide 中的 Neovim 界面。上方是 init.lua 里的搜索按键配置，下方是 gsearch.nvim 的匹配列表。](/public/neovim.webp)](/public/neovim.webp)

这是我在 Mac 上用 [Neovide](https://neovide.dev/) 打开配置文件的样子。第 830 行把 `\gg` 绑到了搜索光标下单词的命令上。下方的分屏列出了 gsearch.nvim 搜索 `gsearch` 的结果。点击图片可以看原图。

## 我自己写的插件

读代码时，我常常要在几个文件之间来回跳。打开第三个文件时，我还想看见最初的搜索结果，也想记得前两个文件里哪几行值得回头看。下面这几个插件就是为这些操作写的。

- [gsearch.nvim](https://github.com/jwu/gsearch.nvim) 用 ripgrep 搜整个项目，把结果留在一个分屏里。我在[这篇使用指南](/wiki/gsearch/)里用 Aseprite 的源码演示了怎么把 20,435 行结果逐步筛到 2 行。
- [win-buf-op.nvim](https://github.com/jwu/win-buf-op.nvim) 管理窗口和缓冲区。我用 `Ctrl + h` 和 `Ctrl + l` 切换缓冲区，用 `Shift + Tab` 回到上一个编辑的文件。
- [searchcmp.nvim](https://github.com/jwu/searchcmp.nvim) 给 `/` 和 `?` 补全搜索词。遇到长变量名，记得开头几个字母就够了。
- [easyhl.nvim](https://github.com/jwu/easyhl.nvim) 给不同的词临时上色。比如同时看两个名字相近的变量，我给它们各选一种颜色。
- [showmarks.nvim](https://github.com/jwu/showmarks.nvim) 把 Vim 标记显示在行号旁边。我还打开了整行高亮，滚回那段代码时能直接看到标记的位置。

## 配色和界面

我用 [onedark.nvim](https://github.com/navarasu/onedark.nvim) 的 `dark` 风格。只有在 Linux 的纯文本控制台里，`TERM` 是 `linux` 时，才切到 [base16-nvim](https://github.com/RRethy/base16-nvim) 的 `base16-3024` 配色。

- [bufferline.nvim](https://github.com/akinsho/bufferline.nvim) 显示顶部的文件标签。只开一个缓冲区时，我把这一栏藏起来。
- [lualine.nvim](https://github.com/nvim-lualine/lualine.nvim) 显示底部状态栏。文件类型和编码放在右边，当前模式放在左边。图标来自 [nvim-web-devicons](https://github.com/nvim-tree/nvim-web-devicons)。
- [nvim-scrollbar](https://github.com/petertriho/nvim-scrollbar) 把搜索命中位置和 Git 改动标在右侧。搜索匹配由 [nvim-hlslens](https://github.com/kevinhwang91/nvim-hlslens) 标出，改过的行由 [gitsigns.nvim](https://github.com/lewis6991/gitsigns.nvim) 标出。
- [snacks.nvim](https://github.com/folke/snacks.nvim) 负责文件选择、目录浏览、终端和通知。想按文件名打开一个文件，我用它的选择器。想留着一组搜索结果慢慢看，我用 gsearch.nvim。

## 补全和语言支持

写代码时，我用 [blink.cmp](https://github.com/saghen/blink.cmp)。候选项来自语言服务器、文件路径、代码片段和当前缓冲区。输入 `/` 或 `?` 时，我关掉了 blink.cmp 的候选项，把搜索补全留给 searchcmp.nvim。

- [nvim-lspconfig](https://github.com/neovim/nvim-lspconfig) 配置语言服务器。我用 clangd 写 C 和 C++，用 Pyright 写 Python，用 rust-analyzer 写 Rust。
- [lazydev.nvim](https://github.com/folke/lazydev.nvim) 给 Lua 语言服务器提供 Neovim 的类型信息，写 `init.lua` 时就能补全 Neovim 的接口。
- [mason.nvim](https://github.com/mason-org/mason.nvim) 管理外部工具。[mason-lspconfig.nvim](https://github.com/mason-org/mason-lspconfig.nvim) 负责语言服务器，[mason-tool-installer.nvim](https://github.com/WhoIsSethDaniel/mason-tool-installer.nvim) 按清单安装格式化和检查工具。
- [nvim-treesitter](https://github.com/nvim-treesitter/nvim-treesitter) 负责语法高亮。我还装了 [vim-glsl](https://github.com/tikhomirov/vim-glsl)、[vex.vim](https://github.com/drichardson/vex.vim) 和 [vim-toml](https://github.com/cespare/vim-toml)，分别处理着色器语言 GLSL、Houdini 的 VEX 和 TOML 配置文件。

## 编辑和检查

我把清理空白和格式化放在两个按键上。改一行代码时，保存文件不会触发整份文件的格式化。

- [trim.nvim](https://github.com/jwu/trim.nvim) 用的是我维护的分支。按 `\w` 清理行尾空白和多余的空行。
- [conform.nvim](https://github.com/stevearc/conform.nvim) 负责格式化。按 `\ff` 会先清理空白，再格式化。直接用 `:w` 保存时，两步都不执行。
- [nvim-lint](https://github.com/mfussenegger/nvim-lint) 在离开插入模式和保存文件后运行检查。Python 用 Ruff，Shell 脚本用 ShellCheck，Dockerfile 用 Hadolint。
- [trouble.nvim](https://github.com/folke/trouble.nvim) 集中显示诊断。我用 `\xd` 只看当前文件的问题。
- [Comment.nvim](https://github.com/numToStr/Comment.nvim) 用来切换注释。[nvim-surround](https://github.com/kylechui/nvim-surround) 用来增删或替换成对的引号和括号。
- [todo-comments.nvim](https://github.com/folke/todo-comments.nvim) 突出显示注释里的 `TODO` 和 `FIXME`。它依赖的 [plenary.nvim](https://github.com/nvim-lua/plenary.nvim) 也计入了开头的插件总数。

## 查看改动和文档

行号旁的 Git 标记告诉我当前文件改了哪些行。要对照多个文件，我用 [diffview.nvim](https://github.com/sindrets/diffview.nvim) 并排看修改前后的代码。

写 Markdown 时，我习惯直接看原文。[render-markdown.nvim](https://github.com/MeanderingProgrammer/render-markdown.nvim) 默认关闭，想看排版时再用 `:RenderMarkdown toggle` 打开。
