---
layout: page
title: 开发环境
lang: zh-CN
description: 我在 Arch Linux、Neovim、Pi、Herdr 和终端里配了什么，为什么这样配。
lead: 我常在几台机器之间切换。换了台电脑，我还想用熟悉的按键找文件、改代码，接着上次的进度往下做。
---

<div class="setup-list">
{% for entry in site.data.setup %}
  <a id="{{ entry.id }}" href="{{ entry.path }}">
    <h2><img src="/public/tech/{{ entry.icon }}" width="44" height="44" alt="">{{ entry.name }}</h2>
    <p>{{ entry.summary }}</p>
  </a>
{% endfor %}
</div>

<p id="dotfiles">我用 <a href="https://www.chezmoi.io/">chezmoi</a> 同步配置，各个平台用的模板都在 <a href="https://github.com/jwu/dotfiles">dotfiles</a> 里。</p>
