---
layout: page
lang: zh-CN
title: 用 gsearch.nvim，给搜索结果再搜一次的机会
description: 在 Aseprite 源码里搜 color，找到了 20,435 行。接下来该搜什么？我看一眼结果，再决定下一个关键词，最后只剩下 2 行。
blog: true
---

在大型项目里做全局搜索，我们常常会遇到一个头疼的问题。搜出来的结果太多，根本不知道从哪儿看起。

比如，我想弄清楚 Aseprite 的吸管为什么默认会把颜色和透明度一起取走。打开源码一搜，光是 `color` 就匹配了 20,435 行。

透明度通常叫 `alpha`，那就找同时有 `color` 和 `alpha` 的行吧。用正则表达式写出来，大概是 `color.*alpha`。等等，万一 `alpha` 写在前面呢？又得补上另一半，变成 `color.*alpha|alpha.*color`。

这还只是两个词。要是再加一个呢？

对我来说，更麻烦的是，**搜之前，我往往连第三个词是什么都不知道。** 得先翻几眼结果，看看写这段代码的人怎么给变量起名。

所以我写了 [gsearch.nvim](https://github.com/jwu/gsearch.nvim)。我想给这两万多行搜索结果再搜一次的机会。搜完还嫌多，就接着搜。

## 先看高亮，再决定留哪些行

在 Aseprite 源码根目录打开 Neovim，输入 `:GS color`，按回车。gsearch.nvim 调用 ripgrep 搜索当前目录，把结果放在下方的分屏里。

接下来我就用 Vim 平常的搜索键 `/`。

在结果窗口输入 `/alpha`，按回车。含有 `alpha` 的地方都亮了起来，列表里还是原来的 20,435 行。我可以按 `n` 多看几处。如果搜错了，换个词就行。

看过高亮，确定这些行值得留下，我才按 `\r`。现在剩下 652 行。

<video controls playsinline preload="none" src="/public/gsearch.mp4?v=3" poster="/public/gsearch.webp" width="1936" style="display:block;width:100%;height:auto;aspect-ratio:1936/1200" aria-label="在 Aseprite 源码里搜索 color，反复用斜杠搜索和前导键加 r 筛选，最后撤销一次筛选并打开源码"><a href="/public/gsearch.mp4">播放 gsearch.nvim 操作演示</a></video>

画面中间会依次显示按键，蓝色标出当前按下的键。留意右上角的行数，按回车确认搜索时，它还没变。等我按完 `\r`，数字才从 20,435 变成 652。

`\r` 是先按反斜杠，再按字母 `r`。插件绑定的是 `<leader>r`，我用的是 Vim 默认的前导键 `\`。如果你的前导键是空格，就按空格再按 `r`。

## 第三个词从哪里来

翻这 652 行时，我看到了好几处 `alpha channel`，还有 `ColorSliders::Channel::Alpha`。原来这里把透明度当作一个颜色通道来处理。第三个词有了，试试 `channel`。

输入 `/channel`，按回车，看一眼高亮，再按 `\r`。剩下 67 行。

这次我注意到一个名字，`EyedropperChannel`。`Eyedropper` 就是吸管。再来一次，输入 `/eyedropper`，按回车，按 `\r`。

只剩 2 行了。

| 每一轮的操作 | 剩余行数 |
| --- | ---: |
| `:GS color`，回车 | 20,435 |
| `/alpha`，回车，`\r` | 652 |
| `/channel`，回车，`\r` | 67 |
| `/eyedropper`，回车，`\r` | 2 |

只有第一轮搜了整个项目。之后每次按 `\r`，插件都拿上一次 `/` 的搜索词，在当前列表的匹配行正文里再筛一遍。文件路径也能被 `/` 高亮，想按路径筛选时，用 `\fr`。

## 这两行正好回答了两个问题

一行在 XML 里，一行在 C++ 里。我想先看默认值，于是又搜了 `/default`，按回车，再按 `\r`。这次只剩下 [data/pref.xml 的第 347 行](https://github.com/aseprite/aseprite/blob/89a9ddcbe0ca3b9cda6d21aa0be0058ae49e72ca/data/pref.xml#L346-L348)。

```xml
<option id="channel" type="EyedropperChannel" default="EyedropperChannel::COLOR_ALPHA" />
```

吸管默认选的通道叫 `COLOR_ALPHA`。那它和只取颜色的 `COLOR` 有什么区别？刚才那行 C++ 代码呢？

在结果窗口按一下 `u`，两行就都回来了。选中 [cmd_eyedropper.cpp 的第 64 行](https://github.com/aseprite/aseprite/blob/89a9ddcbe0ca3b9cda6d21aa0be0058ae49e72ca/src/app/commands/cmd_eyedropper.cpp#L62-L71)，按回车。上方窗口打开源码，光标回到下面的列表里。

[![Aseprite 的吸管代码和筛选后剩下的两行结果。第 64 行把 picked 赋给 color，第 70 行读取原有颜色的透明度。](/public/gsearch.webp)](/public/gsearch.webp)

`COLOR_ALPHA` 直接执行 `color = picked`，取到的颜色连同透明度一起复制过来。下面的 `COLOR` 分支在取到的像素不完全透明时，用它的红、绿、蓝分量重新组合颜色，最后一个参数却是原来的 `color.getAlpha()`。

这就是我喜欢把搜索结果留在分屏里的原因。刚才为了找默认值，我亲手把回答下一个问题的那行代码筛掉了。按一下 `u`，它又回来了。

## 在自己的项目里试试

需要 Neovim 0.11 或更新版本，以及能在终端里运行的 [ripgrep](https://github.com/BurntSushi/ripgrep)。用 lazy.nvim 的话，在插件列表里加上这一项就能用。

```lua
{ 'jwu/gsearch.nvim' },
```

演示用的是[这个版本的 Aseprite](https://github.com/aseprite/aseprite/tree/89a9ddcbe0ca3b9cda6d21aa0be0058ae49e72ca)，包含子模块。想对照行数，可以在终端里准备同一份源码。

```sh
git clone https://github.com/aseprite/aseprite.git
cd aseprite
git switch --detach 89a9ddcbe0ca3b9cda6d21aa0be0058ae49e72ca
git submodule update --init --recursive
nvim README.md
```

[我的 Neovim 配置](/wiki/neovim/)开启了 `ignorecase`、`smartcase` 和 `hlsearch`。这样用小写的 `/alpha` 搜索时，`Alpha` 和 `ALPHA` 也会高亮。要在当前会话里试一下，可以执行 `:set ignorecase smartcase hlsearch`。

换到你自己的项目，挑一个平时嫌结果太多、懒得搜的词。从 `:GS` 开始，第二个词等看到结果再想。
