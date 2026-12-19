# 囧尼的工坊

## 写作

新写或修改博客文章、页面文案、标题、摘要、仓库文档、提交消息和 PR 正文时，按以下顺序使用 [写作规范](specs/writing/style.md)。改旧文时只检查本次改动。原样引用的对话、命令输出和代码保留原字符。

1. 动笔前读[文风](specs/writing/style.md)，确定读者要解决的问题。按[技术写作](specs/writing/technical-writing.md)选择教程、操作指南、参考文档或解释文的结构。
2. 写作时遵守[标点与符号](specs/writing/punctuation.md)。中文用全角标点和「直角引号」。按渲染后的可见文字检查中文与英文、数字和行内代码之间的空格。路径、命令、按键和配置项用行内代码。
3. 初稿完成后逐条对照 [Unslop](specs/writing/unslop.md)，删去套话、重复的限定和没有依据的评价。保留影响结论的条件。中英文都适用通用条款，按正文语言选用对应子项。
4. 交稿前完成[标点自查](specs/writing/punctuation.md#自查)和[文风自查](specs/writing/style.md#自查)。预览文章和列表，检查标题层级、代码排版、链接和锚点。

这 4 份文件原样复制自 `dwbonk-godot` 的 `specs/writing/`，来源版本为 `ca934a93`。其中指向目录外的游戏工程文档、工单模板和 `just check punctuation` 属于源项目。本站按上面的范围应用写作规则，手动自查。同步规范时保留上游出处并核对根目录的 [LICENSE](LICENSE)。

## 开发日志

新增或修订逐日日志时，从[网站工作流](WORKFLOW.md)进入[编写开发日志](workflows/devlog.md)，按[开发日志书写规范](specs/devlog.md)验收。

## 视频录制

录制或修改技术博客视频前，先读[视频录制规范](specs/video-recording.md)，看一段同类旧片。先在正文里检查一段样片，再批量录制。交付前运行[视频检查脚本](specs/check-video.py)，逐段核对按键时机、字幕位置和操作结果，预览手机与桌面上的播放和放大效果。

## 技术博客

- 写个人配置时，先从 [dotfiles](https://github.com/jwu/dotfiles) 核对实现。用 `chezmoi source-path` 定位源文件。区分平台、按键模式和外部依赖，说明每个操作能看到的结果。引用具体实现时链接到对应版本。不要把未核实的使用习惯写成作者经历。
- 博客入口是 `wiki/index.html`。文章沿用 `wiki/` 下的 Markdown 页面和 `layout: page`。模板用 `title` 生成一级标题，正文从二级标题开始。用 `description` 写列表摘要。只有在文章头部设置 `blog: true` 的页面才会出现在博客列表中。
- 调整列表时保留已有文章的公开地址。检查首页、博客入口、文章页和返回链接。Jekyll 构建排除 `AGENTS.md`、`WORKFLOW.md`、`specs/` 和 `workflows/`。
