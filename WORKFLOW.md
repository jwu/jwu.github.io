# 网站工作流

按本次研发任务选择入口。内容运营和线上发布分工见[网站研发](AGENTS.md#网站研发)。

| 任务 | 操作步骤 | 验收依据 |
| --- | --- | --- |
| 修改技术文章布局、样式或组件 | [检查技术文章页面](workflows/site.md#检查技术文章页面) | [技术文章](specs/site.md#技术文章) |
| 修改博客列表、订阅源、分享图或首页新闻 | [检查博客和新闻](workflows/site.md#检查博客和新闻) | [博客和新闻](specs/site.md#博客和新闻) |
| 修改作品页模板、数据格式或图标 | [检查我的作品](workflows/site.md#检查我的作品) | [我的作品](specs/site.md#我的作品) |
| 修改开发日志日历、卡片、详情页或素材渲染 | [检查开发日志页面](workflows/site.md#检查开发日志页面) | [开发日志页面](specs/devlog.md#开发日志页面) |
| 本地预览与研发交付 | [本地预览与研发交付](workflows/publish.md) | [交付范围](specs/site.md#交付范围) |

涉及媒体播放器、嵌入模板或视频文件校验时，对照[技术博客截图与视频规范](specs/video-recording.md)，并用 [`specs/check-video.py`](specs/check-video.py) 检查 MP4 和 WebP 封面。
