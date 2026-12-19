---
layout: page
lang: zh-CN
title: 还没做第一关，先给空场景写个测试
description: 从 Godot 项目设置里读取启动场景，检查它能否加载、实例化，以及根节点的类型是否正确。
devlog_project: godot-template
---

<p class="eyebrow">001 / Godot · 项目起步</p>

一个刚建好的 Godot 项目，按下 F5 能打开窗口。等菜单、加载画面、第一关都加进来，工程设置里的启动路径还对吗？如果有人移动了文件，什么时候能发现？

我在 [Godot Template](https://github.com/jwu/godot-template) 里放了一条很小的测试。它从项目设置读取 `application/run/main_scene`，按这个路径加载场景，再实例化一次，检查根节点能不能当作 `Control` 使用。

这里有个容易忽略的细节。如果测试直接写死 `main.tscn`，即使项目已经指向另一个不存在的入口，测试依然可能通过。从设置读路径，就能检查启动时真正选中的那个场景。

## 怎么复现

按模板 README 准备好 Godot 4.7 和相关工具，在模板根目录运行下面几条命令。

```sh
just init
just import
just check unit
just play
```

前三步能在没有画面的环境里完成。最后一步留给自己，看看窗口里实际出现了什么。测试只检查了场景加载和根节点类型，按钮能不能点、画面有没有被遮住，依然得进游戏看。

如果游戏以后改用 `Node2D` 做入口，这条测试也得跟着改。它记录的是这个模板当前的选择。

[读这条测试](https://github.com/jwu/godot-template/blob/0b8b5b3879a257731c7d098e8c324e54fc51aae6/game/tests/unit/main_test.gd)
