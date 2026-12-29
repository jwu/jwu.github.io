---
layout: page
lang: zh-CN
media_preview: true
blog: true
day_order: 1
date: "2026-12-29"
title: 我折腾了这么多 Agent，最后只想和一个 AI 聊天
description: 我从和一个 Agent 反复改稿开始，慢慢把分工、检查和验收交给项目里的 Lead。要是事情跨了项目，谁来记得下一步该找谁？
keywords: Personal Agent Lead Agent 多 Agent 协作 Pi Herdr Harness Discord
---

[![一群小机器人围着两个人和一只黑猫。](/wiki/images/personal-agent/cover.png)](/wiki/images/personal-agent/cover.png)

现在有很多事情，我只跟一个 Agent 聊。我要做什么，哪里不满意，直接跟它说。接下来找谁做、怎么分工、做完了找谁看，都是它去交代。

我还没到能把所有事情都放手交给一个 Agent 的程度。不过能做到现在这样，我已经挺满意了。

就拿这篇文章的公众号版来说，改排版的时候，有一版预览在电脑上打开，整篇文章只有手机那么宽，连标题都没有。

我只要跟我的 Personal Agent 说，接下来要怎么改。

我的 Personal Agent 会判断这个任务属于哪个项目，找到对应的仓库，在那里启动一个 Lead Agent，把任务交给它。

任务怎么拆、交给谁做，由 Lead Agent 自己编排。后面的审核、测试、发布，也由它负责。做完以后，它再把结果汇报给我的 Personal Agent。

**我最后只要听 Personal Agent 汇报就行了。**

现在说起来这么简单的一件事，我折腾了挺长时间。要是写一句「你是一个优秀的项目经理」，再给它装个能调用其他 Agent 的工具就能搞定，我应该早就用上了。

这里面有不少工程，是我一边用，一边发现少了什么，再一点点搭起来的。

[![蓝色圆圈代表 Agent，P 代表我的 Personal Agent。有些事我交给 P 跟进，有些事我直接找项目的 Lead。](/wiki/images/personal-agent/evolution.png)](/wiki/images/personal-agent/evolution.png)
<small>蓝色圆圈代表 Agent，P 代表我的 Personal Agent。有些事我交给 P 跟进，有些事我直接找项目的 Lead。</small>

## Agent 自主运作的三个养成阶段

我觉得，要让 Agent 高质量地自主运作，必然会经历这三个阶段。而这三个阶段，恰恰是没有 AI 的时候，每个项目 Lead 日常在做的事情。只不过现在，你要独自一人面对 AI，把这套工程搭建起来。你对工程的理解越深，让 Agent 高质量自主运转的可能性就越高。

[![与 Agent 配合的三个阶段，身在其中、监督指导、置身事外。](/wiki/images/personal-agent/autonomy.png)](/wiki/images/personal-agent/autonomy.png)
<small>图例参考 IndyDevDan</small>

## 先把一件事做完

别一上来就纠结，怎么搭一套高大上的多 Agent 工作流，让它们自己干活。

开个文件夹，在里面打开你熟悉的 Agent 工具（如 Pi、Codex、DeepSeek Harness 等），跟它聊，先把一件事做完。

我提要求，它做一版。我看结果，再提意见。这时候我当然在 Loop 里。可要是每次都得我这么盯着，我觉得自己肯定算不上一个优秀的 AI 工程师。

**记住，我们的目标是让自己置身事外。**

所以，每一轮做完，我都会想，刚才哪些话下次不用再说，哪些检查下次不用我亲自做？

反复交代的规矩，写进 `AGENTS.md`。工程自检、质量把关、数据评测、监控反馈，能交给脚本的就写成脚本。这些一点点积累起来，就是这个工程的 **Harness**。

[![In the Loop 这一阶段，我和 Agent 一起把 Harness 搭起来。](/wiki/images/personal-agent/workflow.png)](/wiki/images/personal-agent/workflow.png)
<small>In the Loop 这一阶段，我和 Agent 一起把 Harness 搭起来。</small>

## 分一个 Agent 出来

Harness 积累到一定程度，工程也越来越复杂。有时候我新开一个对话，光是读完项目里的规矩、文档和代码，Agent 还没开工，上下文就快填满了。

另一方面，工程结构划分得越清楚，原来耦合在一起的事情就越容易拆开，很多活儿也就可以并行做了。比如这篇文章，一个 Agent 去核对技术细节，另一个可以同时检查手机和电脑上的排版。

不管是想给上下文腾点地方，还是想让几件事同时往前走，折腾到这儿，你大概都会想，多找几个 Agent 一起来干吧。

我最先用上的是同步的 Subagent，比如我之前写的 Pi 扩展 [pi-subagents](https://github.com/jwu/pi-subagents)。

[![同步调用：子 Agent 在自己的上下文里干活，主 Agent 等它回来。](/wiki/images/personal-agent/context.png)](/wiki/images/personal-agent/context.png)
<small>同步调用：子 Agent 在自己的上下文里干活，主 Agent 等它回来。</small>

主 Agent 调用 `subagent`，另开一个 Pi 进程，把任务交代过去。默认情况下，子 Agent 看得到同一份项目文件，但没有主 Agent 之前的对话记录。它自己翻代码、跑测试，最后把结果带回来。

## 让 Agent 异步协作

同步调用有个麻烦：主 Agent 把活儿派出去以后，就得等子 Agent 干完。比如子 Agent 在查排版，我想跟主 Agent 接着改文章的开头，也得等。

能不能把活儿派出去，主 Agent 也不用等？

这就是异步调用。我写的 [pi-herdr-agents](https://github.com/jwu/pi-herdr-agents) 就是这么做的。任务派出去，主 Agent 接着跟我改稿。子 Agent 查完排版，再发消息把结果送回来。

异步的实现要复杂一些。对原理感兴趣的朋友，可以看看我上一篇[《Pi + Herdr 多 Agent 工作流设计》](/wiki/pi-herdr/)。

<style>
.agent-timelines span { display: none; }
@media (prefers-reduced-motion: reduce) {
  .agent-timelines img { display: none; }
  .agent-timelines span { display: block; }
}
</style>

<a class="agent-timelines" href="/wiki/images/personal-agent/timelines.gif"><img src="/wiki/images/personal-agent/timelines.gif" alt="同步与异步协作的时间线"><span>同步调用时，主 Agent 得等子 Agent 查完排版才能继续改稿。异步调用时，两边可以同时开工，子 Agent 查完再发消息。点击查看动图。</span></a>
<small>主 Agent 改稿的同时，子 Agent 在检查排版。</small>

要让几个 Agent 真正并行干活，有两件事特别重要：

1. **把工程的模块划分清楚：** 哪些任务可以同时开工，哪些得等另一个模块先把接口定下来，考验的是你对工程的理解。
2. **给每个 Agent 隔离好工作区：** 几个 Agent 共用一个工作目录，一个刚改到一半，另一个可能就拿这份代码去跑测试了。比如用 `git worktree`，就可以在同一个仓库里给每个写代码的 Agent 分配独立的工作目录和分支。

## 培养一个优秀的 Lead Agent

培养一个优秀的 Lead，只要做好以下三点：

1. 为它设计好编排（Orchestration）文档。
2. 定义好工程规范（spec）。
3. 定义好工作流程（workflow）。

如果大家想了解怎么写出一个好的 Lead Agent，欢迎关注我。下期我会一步步教大家搭建自己的 Lead Agent。

## 为每个打磨到这一步的项目配一个 Lead

一个项目的编排、规范和工作流程都磨合得差不多了，我就给它配一个 Lead。

比如，博客的 Lead 在部署后要去线上确认文章能不能打开。公众号的 Lead 检查完排版，还得等我定稿、点头，才能发。

[![各项目的 Lead 负责分工和验收。我现在还要分别找它们。](/wiki/images/personal-agent/leads.png)](/wiki/images/personal-agent/leads.png)
<small>各项目的 Lead 负责分工和验收。我现在还要分别找它们。</small>

这样，一个项目我只用跟一个 Agent 聊。可要是一件事牵扯到两个项目，我又得在两个 Lead 中间传话了。

## 我想把对话留在 Discord

下面这两节写的是我的设想。我想用 [pi-durable](https://github.com/earendil-works/pi/tree/main/packages/durable) 把我的 Personal Agent 接到 Discord 上。

它得认识每个项目的 Lead，知道各自管什么、上哪儿找。以后我只在 Discord 里跟它聊，由它去跟这些 Lead 沟通。

[![我的设想：项目里的分工保持不变，我只跟个人 Agent 沟通。](/wiki/images/personal-agent/discord.png)](/wiki/images/personal-agent/discord.png)
<small>我的设想：项目里的分工保持不变，我只跟个人 Agent 沟通。</small>

比如我在外面，拿手机发一句：

> 博客那篇发了以后，把正式链接补到公众号的稿子里，改好了叫我看一下。

这句话里最麻烦的两个字，是「以后」。

我发消息的时候，博客可能还没部署完。我放下手机，过了几个小时，服务中间说不定还重启了一次。等博客真的上线，谁还记得我说过这件事？

用 pi-durable 配上持久化存储，可以把会话和正在做的任务保存下来，进程恢复后接着做。可我不再发消息，谁来唤醒它？

## 我不说话的时候，它也得记得

我觉得，要让 Personal Agent 主动干活，有三个设计特别重要。

**订阅**：我会让 Personal Agent 主动订阅所有 Agent 返回的事件。比如博客的 Lead 确认文章已经上线，发回正式链接，Personal Agent 就知道该去找公众号的 Lead 改稿了。

**事件钩（Webhook）**：有些事发生在 Agent 外面。比如有人在 GitHub 上新建了一个 Issue，或者合并了一个 PR，GitHub 就可以通过 Webhook 通知 Personal Agent。

**定时器（cron）**：哪怕一条消息都没收到，我也可以让它每天早上八点查一遍，还有哪些事在等结果，该找哪个 Lead 跟进。

[![三种方式都可以单独唤醒 Personal Agent。](/wiki/images/personal-agent/loop.png)](/wiki/images/personal-agent/loop.png)
<small>三种方式都可以单独唤醒 Personal Agent。</small>

每次醒来，它先看一眼任务进度。比如早上八点已经查到博客上线了，链接也补好了，八点零一分才收到博客 Lead 的通知，就不用再改一次稿子。

## 总结

我到现在也没找到一个能让自己完全置身事外的办法。

前面讲的项目分工，是我这段时间一点点试出来的。每跑通一项业务，我就把做法留在工程里。下次再做，看看哪些地方还得我操心，再接着改。慢慢地，这件事我也就敢放心交给 Agent 了。

我觉得，别人怎么用 AI Agent，很难原封不动地套在自己身上。我跟大家介绍我的做法，也是一样的道理。每个人手上的业务都不一样，肯定也有一套自己用得顺、讲得通的工作方式。

我现在看起来能「统领大军」了，可在这之前，我花了小半年做工程上的铺垫。一个项目一个项目地跑，一个 Lead 一个 Lead 地设计。哪些事它能自己决定，哪些事得回来问我，出了问题怎么查，都得在实际干活的时候磨出来。最后，Personal Agent 才能跟这些 Lead 顺畅地沟通。

当然，AI 发展得这么快，花了小半年才搭起来的这套东西，说不定再过半年就用不上了。

你会因此沮丧吗？

我倒是能欣然接受。真到了那天，我不就又少操了一份心吗？
