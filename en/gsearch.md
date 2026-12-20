---
layout: page
lang: en
title: Narrow 20,435 matches down to two with gsearch.nvim
description: I wanted to know why Aseprite's eyedropper picks up opacity along with color. Each search through the results gave me a clue about what to try next.
blog: true
day_order: 3
date: "2026-12-17"
translation_of: /wiki/gsearch/
---

I wanted to know why Aseprite's eyedropper picks up both color and opacity by default. A search for `color` in the source tree turned up 20,435 lines.

Opacity usually goes by `alpha`, so I could look for `color.*alpha`. What if `alpha` comes first? Now the pattern is `color.*alpha|alpha.*color`.

I didn't even know what the third word would be. I needed to see what the developers called things in the code. That's why I wrote [gsearch.nvim](https://github.com/jwu/gsearch.nvim). It lets me search within the results as many times as I like.

## Preview matches before you filter

Open Neovim at the root of the Aseprite source tree. Type `:GS color` and press `Enter`. gsearch.nvim runs ripgrep in the current directory and opens the results in a split below the editor.

In the results window, type `/alpha` and press `Enter`. Vim highlights the matches, but all 20,435 lines are still there. Press `n` to inspect a few more matches. If the word looks wrong, try another search.

Once you're happy with the matches, press `\r` to keep them. In my checkout, that leaves 652 lines.

<video controls playsinline preload="metadata" src="/public/en/gsearch.mp4" poster="/public/en/gsearch.webp" width="1936" height="1060" aria-label="Search Aseprite for color, filter the results with repeated searches and leader plus r, then open each of the two remaining matches."><a href="/public/en/gsearch.mp4">Watch the gsearch.nvim demo</a></video>

The current key lights up in blue in the middle of the video. Watch the count at the top right. It stays at 20,435 when I press `Enter` and drops to 652 when I press `\r`.

The mapping is `<leader>r`. I use Vim's default leader, `\`, so I press the backslash key and then `r`. If your leader is `Space`, press `Space` and then `r`.

## Find the next search term

Among those 652 lines, I spotted several mentions of `alpha channel` and a name, `ColorSliders::Channel::Alpha`. Aseprite treats alpha as a color channel. That gave me my third word.

Type `/channel`, press `Enter`, and check the highlights. Press `\r` to narrow the list to 67 lines. This time I spotted `EyedropperChannel`. Repeat the search and filter with `/eyedropper` to get down to two lines.

| Keys | Lines left |
| --- | ---: |
| `:GS color`, `Enter` | 20,435 |
| `/alpha`, `Enter`, `\r` | 652 |
| `/channel`, `Enter`, `\r` | 67 |
| `/eyedropper`, `Enter`, `\r` | 2 |

Only `:GS` searches the whole project. Each `\r` applies the last `/` pattern to the source text in the current list. Vim also highlights matches in file paths. To filter by path, use `\fr` (`<leader>fr`).

## Read the default and the code that uses it

Press `Down` to select the second result, then press `Enter`. The upper window opens [line 347 of data/pref.xml](https://github.com/aseprite/aseprite/blob/89a9ddcbe0ca3b9cda6d21aa0be0058ae49e72ca/data/pref.xml#L346-L348).

```xml
<option id="channel" type="EyedropperChannel" default="EyedropperChannel::COLOR_ALPHA" />
```

The default is `COLOR_ALPHA`. How does that differ from `COLOR`?

The cursor is still in the results window. Press `Up` and then `Enter` to open [line 64 of cmd_eyedropper.cpp](https://github.com/aseprite/aseprite/blob/89a9ddcbe0ca3b9cda6d21aa0be0058ae49e72ca/src/app/commands/cmd_eyedropper.cpp#L62-L71).

[![The two matches below Aseprite's eyedropper code. Line 64 assigns picked to color. Line 70 reads the original alpha value.](/public/gsearch.webp)](/public/gsearch.webp)

`COLOR_ALPHA` runs `color = picked`, copying the sampled color and its alpha value. In the `COLOR` branch, if the sampled pixel isn't fully transparent, Aseprite takes its red, green, and blue components. The last argument, `color.getAlpha()`, preserves the original opacity.

## Try it in your project

You'll need Neovim 0.11 or later and [ripgrep](https://github.com/BurntSushi/ripgrep) on your `PATH`. If you use lazy.nvim, add this entry to your plugin list.

```lua
{ 'jwu/gsearch.nvim' },
```

To compare counts with the video, check out [the same Aseprite revision](https://github.com/aseprite/aseprite/tree/89a9ddcbe0ca3b9cda6d21aa0be0058ae49e72ca) and its submodules.

```sh
git clone https://github.com/aseprite/aseprite.git
cd aseprite
git switch --detach 89a9ddcbe0ca3b9cda6d21aa0be0058ae49e72ca
git submodule update --init --recursive
nvim README.md
```

[My Neovim setup](/wiki/neovim/) highlights `Alpha` and `ALPHA` when I search for `/alpha`. To try the same settings in your current session, run `:set ignorecase smartcase hlsearch`.

In your own project, start with `:GS` and a word you usually avoid because it matches too many lines. Let the results suggest the next word.

{% comment %}
Use the Aseprite revision and search settings above. Capture Neovim after each key in the table, then capture Down, Enter, Up, and Enter. The recording script sends the keys through Neovim's remote API. Wait 0.6 seconds after Enter and 0.65 seconds after each filter before checking the line count.
Render the English captions, counts, and key highlights over the original screenshots at 1936×1060. Show each typed character for 0.16 seconds and hold each opened match for 3.84 seconds. Export the first frame as WebP and the silent video with FFmpeg at 25 fps using libx264, CRF 14, yuv420p, and +faststart.
{% endcomment %}
