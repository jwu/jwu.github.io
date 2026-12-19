# 囧尼的工坊

## 写作

新写或修改博客文章、页面文案、标题、摘要、仓库文档、提交消息和 PR 正文时，按以下顺序使用 [写作规范](specs/writing/style.md)。改旧文时只检查本次改动。原样引用的对话、命令输出和代码保留原字符。

1. 动笔前读[文风](specs/writing/style.md)，确定读者要解决的问题。按[技术写作](specs/writing/technical-writing.md)选择教程、操作指南、参考文档或解释文的结构。
2. 写作时遵守[标点与符号](specs/writing/punctuation.md)。中文用全角标点和「直角引号」。按渲染后的可见文字检查中文与英文、数字和行内代码之间的空格。路径、命令、按键和配置项用行内代码。
3. 初稿完成后逐条对照 [Unslop](specs/writing/unslop.md)，删去套话、重复的限定和没有依据的评价。保留影响结论的条件。中英文都适用通用条款，按正文语言选用对应子项。
4. 交稿前完成[标点自查](specs/writing/punctuation.md#自查)和[文风自查](specs/writing/style.md#自查)。预览文章和列表，检查标题层级、代码排版、链接和锚点。

这 4 份文件原样复制自 `dwbonk-godot` 的 `specs/writing/`，来源版本为 `ca934a93`。其中指向目录外的游戏工程文档、工单模板和 `just check punctuation` 属于源项目。本站按上面的范围应用写作规则，手动自查。同步规范时保留上游出处并核对根目录的 [LICENSE](LICENSE)。

## 网站维护

改动前从[网站工作流](WORKFLOW.md)选择对应任务。博客、首页新闻、作品和发布范围见[网站栏目与交付规范](specs/site.md)。逐日记录、日历、卡片和详情页见[开发日志规范](specs/devlog.md)。

记录新约定时，把可检查的结果写在 `specs/`，把操作步骤写在 `workflows/`。步骤按依赖顺序编号，每步以加粗的动作短句开头。同一条规则只在一处定义，其他位置链接到对应小节。新增流程时更新 [WORKFLOW.md](WORKFLOW.md)。

## 技术博客

- 写配置文章或分段审稿时，按[编写技术文章](workflows/site.md#编写技术文章)核对实际配置、版本和操作结果。正文结构和版式见[技术文章](specs/site.md#技术文章)。
- 制作截图和视频时，按[制作技术演示](workflows/media.md)选择样片、复现操作并检查成片。画面、标注和导出要求见[技术博客截图与视频规范](specs/video-recording.md)。
