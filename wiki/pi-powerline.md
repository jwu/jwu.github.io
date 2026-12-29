---
layout: page
lang: zh-CN
blog: true
date: "2026-12-29"
day_order: 2
title: 用 pi-powerline 调整 Pi 输入框和页脚的布局
description: 把 Git 分支放在输入框上方，把上下文用量放在下方，页脚留给累计的输入和输出 Token。用一份 JSON 改布局，也可以先试 4 种临时预览。
keywords: Pi pi-powerline 状态栏 上下文 Token Git 分支
---

假设我要让 Pi 改一段代码。按回车前，我想先看一眼当前的 Git 分支。等 Pi 读完几个大文件，我想知道上下文窗口用了多少。至于这次会话一共用了多少输入和输出 Token，可以留到最后再看。

在[我的 Pi 配置](/setup/pi/)里，分支和用量原来都在页脚。现在我给 [pi-powerline 加了布局设置](https://github.com/jwu/pi-powerline/releases/tag/v0.12.0)，可以把分支移到输入框上沿，把上下文用量放在下沿，页脚只留累计的 Token 数。

{% include terminal-demo.html folder="pi/powerline" clip="themes" width="1080" height="420" label="依次预览 Aurora、Ember、Lagoon 和 Paper，比较分支、上下文和 Token 数的位置" %}

留意演示里的 `main`。它在 Aurora 里紧跟着目录名，换到 Ember 就到了右上角，在 Lagoon 里又跟着完整路径移到了输入框下方。画面用 80 列宽的终端和示例会话数据生成。

## 先试试 Ember

这 4 种布局从 pi-powerline v0.12.0 开始提供。这个版本需要 Pi 1.6.0 或更高版本，Node.js 至少要用 22.19.0。

第一次安装，在终端运行下面的命令。

```sh
pi install npm:pi-powerline
```

已经装过这个 [npm 包](https://www.npmjs.com/package/pi-powerline)就用更新命令。

```sh
pi update npm:pi-powerline
```

这两条命令都没有锁定 v0.12.0。回到 Pi，输入 `/reload`。不改配置，默认外观和以前一样。

要试开头那种排法，在 Pi 里输入 `/powerline preview:ember`。对着演示里的 Ember 看，右上角是分支，下沿右侧是 10 格进度条和 `42.5%/200k`。这表示上下文窗口能装约 20 万个 Token，当前用了 42.5%。

页脚左侧的 `↑12k` 和 `↓3.4k` 分别是会话累计的输入和输出 Token。多轮对话会反复用到前文，所以把这两个数相加，算不出当前窗口占了多少。比如 Pi 压缩上下文后，占用率可能下降，之前几轮的用量仍然算在[会话累计值](https://github.com/jwu/pi-powerline/blob/v0.12.0/extensions/footer.ts#L130-L157)里。

想换个位置看，可以在同一会话里接着试。每种布局都附了一份完整配置。

- `/powerline preview:aurora` 把模型、目录和分支排在左上角。[Aurora 配置](https://github.com/jwu/pi-powerline/blob/v0.12.0/examples/aurora.json)
- `/powerline preview:ember` 在进度条旁边标出上下文用量。[Ember 配置](https://github.com/jwu/pi-powerline/blob/v0.12.0/examples/ember.json)
- `/powerline preview:lagoon` 把路径和分支放在下沿，模型和 Token 数放在页脚。[Lagoon 配置](https://github.com/jwu/pi-powerline/blob/v0.12.0/examples/lagoon.json)
- `/powerline preview:paper` 用斜杠分隔文字，适合浅色终端。[Paper 配置](https://github.com/jwu/pi-powerline/blob/v0.12.0/examples/paper.json)

前三种布局用到了 Nerd Font 图标。如果终端里显示的是方框，可以改用 Paper。预览沿用终端的背景色和输入文字颜色。

输入 `/powerline preview:off` 就能恢复原来的布局。预览不写配置文件，开始新会话或执行 `/reload` 也会结束预览。

## 把页脚精简到只剩输入和输出

如果喜欢 Ember 的排法，又想去掉色块、费用和 MCP 状态，可以把 [Ember 的 JSON](https://github.com/jwu/pi-powerline/blob/v0.12.0/examples/ember.json) 精简成下面这样。

```json
{
  "layout": {
    "top": {
      "left": ["model"],
      "right": ["folder", "branch"]
    },
    "bottom": {
      "left": ["thinking"],
      "right": ["bar", "context"]
    },
    "footer": {
      "left": ["input", "output"],
      "right": []
    },
    "componentSep": " / "
  }
}
```

只想在一个受信任的项目里试，就把这段 JSON 保存到项目下的 `.pi/extensions/pi-powerline.json`。要让各个项目共用，默认路径是 `~/.pi/agent/extensions/pi-powerline.json`。文件已存在时，只替换里面的 `layout`，保留其他设置。保存后在 Pi 里执行 `/reload`。

输入框上沿 `top`、下沿 `bottom` 和页脚 `footer` 都分左右两侧，一共 6 个区域。每侧按数组顺序显示组件。比如 `folder` 在 `branch` 前面，配上 `componentSep`，演示里的目录和分支就会显示成 `pi-powerline / main`。页脚右侧写了 `[]`，所以这一侧留空。

如果只想在某个项目里调换目录和分支的顺序，可以把上面的配置放在全局文件里，再在项目文件里写下面这几行。

```json
{
  "layout": {
    "top": {
      "right": ["branch", "folder"]
    }
  }
}
```

再执行一次 `/reload`，右上角会变成 `main / pi-powerline`。项目配置会替换整个右侧数组，左侧的模型名和另外两行沿用全局配置。

如果看不到分支，在 Git 仓库里运行 `/powerline info`，检查实际加载的配置路径和 `footer` 开关。即使把分支移到上沿，也得保持 `footer` 开启，Pi 通过自定义页脚提供分支数据。原来写在 Pi 的 `settings.json` 里的开关仍然有效，同一范围内优先用专用配置文件的值。

想再加点信息，可以查[全部 17 个组件和样式选项](https://github.com/jwu/pi-powerline/blob/v0.12.0/README.md#build-your-own-layout)。比如两个项目的目录同名，就把 `folder` 换成 `cwd`，让 Pi 直接显示完整路径。

{% comment %}
原片取自 jwu/pi-powerline v0.12.0 的 assets/themes.mp4。按 scripts/gallery.py 和 scripts/promo.py 用示例数据渲染 80 列布局，依次展示 Aurora、Ember、Lagoon、Paper 各 2.4 秒，无实机按键。保留原片 H.264、yuv420p、1080×420、10 fps、静音和 faststart。用 ffmpeg 取首帧，Pillow 以 quality=90、method=6 导出 WebP。
{% endcomment %}
