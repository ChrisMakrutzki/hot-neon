<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/icon-dark.svg">
    <img src="assets/icon-light.svg" alt="Hot Neon's icon, a neon tube bent into an N" height="48" align="absmiddle">
  </picture>
  Hot Neon
</h1>

Warm neon colours for code: red, green, gold and magenta, with cobalt blue as the accent.

I spend the day in an editor, a terminal, Claude Code and my notes, and I wanted them all in the same colours. Most themes cover one or two of those tools, and their light version often feels like a different theme. Hot Neon covers eight tools in three variants, and a colour I change in one place changes in every tool.

[![check](https://github.com/ChrisMakrutzki/hot-neon/actions/workflows/check.yml/badge.svg)](https://github.com/ChrisMakrutzki/hot-neon/actions/workflows/check.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

![Hot Neon in Rex: Neovim and a shell](screenshots/rex-hot-neon.png)

| Variant | Background | When to use it |
|---|---|---|
| Hot Neon | `#000000` | For the most contrast: true black with warm greys. |
| Hot Neon Soft | `#131416` | For long sessions, where pure black next to bright colours gets tiring: a near-black with slightly cool greys. |
| Hot Neon Light | `#f7f7f9` | The light variant: a near-white with Soft's cool greys, and the same hues taken only as deep as they need to be to stay readable. |

![Hot Neon palette](docs/hot-neon.svg)
![Hot Neon Soft palette](docs/hot-neon-soft.svg)
![Hot Neon Light palette](docs/hot-neon-light.svg)

## Screenshots

| | Hot Neon | Soft | Light |
|---|---|---|---|
| VS Code | ![Hot Neon in VS Code](screenshots/vscode-hot-neon.png) | ![Hot Neon Soft in VS Code](screenshots/vscode-hot-neon-soft.png) | ![Hot Neon Light in VS Code](screenshots/vscode-hot-neon-light.png) |
| JetBrains IDEs | ![Hot Neon in JetBrains IDEs](screenshots/intellij-hot-neon.png) | ![Hot Neon Soft in JetBrains IDEs](screenshots/intellij-hot-neon-soft.png) | ![Hot Neon Light in JetBrains IDEs](screenshots/intellij-hot-neon-light.png) |
| Neovim | ![Hot Neon in Neovim](screenshots/nvim-hot-neon.png) | ![Hot Neon Soft in Neovim](screenshots/nvim-hot-neon-soft.png) | ![Hot Neon Light in Neovim](screenshots/nvim-hot-neon-light.png) |
| Rex | ![Hot Neon in Rex](screenshots/rex-hot-neon.png) | ![Hot Neon Soft in Rex](screenshots/rex-hot-neon-soft.png) | ![Hot Neon Light in Rex](screenshots/rex-hot-neon-light.png) |
| Claude Code | ![Hot Neon in Claude Code](screenshots/claude-hot-neon.png) | ![Hot Neon Soft in Claude Code](screenshots/claude-hot-neon-soft.png) | ![Hot Neon Light in Claude Code](screenshots/claude-hot-neon-light.png) |
| Obsidian | ![Hot Neon in Obsidian](screenshots/obsidian-hot-neon.png) | ![Hot Neon Soft in Obsidian](screenshots/obsidian-hot-neon-soft.png) | ![Hot Neon Light in Obsidian](screenshots/obsidian-hot-neon-light.png) |

## Ports

| Tool | Files | Variants |
|---|---|---|
| JetBrains IDEs (Islands UI, 2025.3+) | `intellij/` | all three |
| VS Code | `vscode/` | all three |
| Neovim, with lualine | `colors/`, `lua/lualine/themes/` | all three |
| Claude Code | `claude/` | all three |
| iTerm2 | `iterm2/` | all three |
| Ghostty | `ghostty/` | all three |
| [Rex](https://www.superlogical.com) | `iterm2/` (imported) | all three |
| Obsidian | `theme.css`, `manifest.json` | all three |

## Install

Except for Neovim, the steps below run in a clone of this repository:

```sh
git clone https://github.com/ChrisMakrutzki/hot-neon.git
cd hot-neon
```

### JetBrains IDEs

Build the plugin:

```sh
intellij/build.sh
```

The script needs zsh and zip, which ship with macOS. It builds `intellij/hot-neon-islands-<version>.jar`. Install it with Settings → Plugins → ⚙ → Install Plugin from Disk, then pick Hot Neon Islands, Hot Neon Islands Soft or Hot Neon Islands Light under Settings → Appearance → Theme. Each comes with a matching editor colour scheme.

### VS Code

Link the extension folder, then restart VS Code:

```sh
ln -s "$PWD/vscode" ~/.vscode/extensions/hot-neon
```

Then pick the theme with Preferences: Color Theme (⌘K ⌘T).

### Neovim

With [lazy.nvim](https://github.com/folke/lazy.nvim):

```lua
{
  "ChrisMakrutzki/hot-neon",
  lazy = false,
  priority = 1000,
  config = function()
    vim.cmd.colorscheme("hot-neon-soft") -- or "hot-neon", "hot-neon-light"
  end,
}
```

lualine's `auto` theme picks up the matching statusline by the colorscheme's name. In LazyVim, keep `{ "ChrisMakrutzki/hot-neon", lazy = false, priority = 1000 }` without the `config` function, and add `{ "LazyVim/LazyVim", opts = { colorscheme = "hot-neon-soft" } }`.

### Claude Code

```sh
mkdir -p ~/.claude/themes
cp claude/*.json ~/.claude/themes/
```

Then pick Hot Neon, Hot Neon · Soft or Hot Neon · Light with `/theme`. Claude Code reloads the folder on its own; restart it once if `~/.claude/themes/` didn't exist before.

### iTerm2

Open a file in `iterm2/` to import it, then choose it under Settings → Profiles → Colors → Color Presets.

### Ghostty

```sh
mkdir -p ~/.config/ghostty/themes
cp ghostty/* ~/.config/ghostty/themes/
```

Then in `~/.config/ghostty/config`:

```
theme = light:Hot Neon Light,dark:Hot Neon Soft
```

### Rex

[Rex](https://www.superlogical.com) is a terminal and multiplexer for macOS from Superlogical, in beta. It imports iTerm2 colour files. Use Import Theme File from the command palette, or from a shell:

```sh
rex -C <client> do client.theme.import path="$PWD/iterm2/Hot Neon Soft.itermcolors"
```

`rex client ls` lists the client labels. Then choose the theme as the dark or light theme in Rex's settings.

### Obsidian

Copy `theme.css` and `manifest.json` into `<vault>/.obsidian/themes/Hot Neon/`, then pick Hot Neon under Settings → Appearance → Themes. The dark base colour scheme shows Soft, the light one Light. With the [Style Settings](https://github.com/mgmeyers/obsidian-style-settings) plugin, Hot Neon → True black switches dark mode to the true-black variant.

## Contrast

Every text and syntax colour reaches at least 4.5:1 (WCAG AA) against the background, the cursor line and popups, in all three variants. The build fails if one drops below.

<details>
<summary>Ratios per colour</summary>

<!-- contrast:start -->
| Role | Token | Hot Neon | Hot Neon Soft | Hot Neon Light |
|---|---|---|---|---|
| Background | `base.bg` | `#000000` | `#131416` | `#f7f7f9` |
| Text | `base.fg` | `#f2eef0` 18.3:1 | `#f0f0f2` 16.2:1 | `#1b1c20` 15.9:1 |
| Muted text | `base.muted` | `#aca6b0` 8.8:1 | `#a9aab0` 8.0:1 | `#4b4c53` 8.0:1 |
| Comments | `syntax.comment` | `#827b86` 5.1:1 | `#83848c` 5.0:1 | `#66676f` 5.3:1 |
| Keywords | `syntax.keyword` | `#ff5fd2` 7.8:1 | `#ff5fd2` 6.9:1 | `#c31c9c` 4.9:1 |
| Strings | `syntax.string` | `#4dff88` 16.0:1 | `#4dff88` 14.0:1 | `#057c38` 5.0:1 |
| Numbers | `syntax.number` | `#ffc93d` 13.7:1 | `#ffc93d` 12.0:1 | `#876606` 5.0:1 |
| Functions | `syntax.function` | `#3fd2ff` 11.9:1 | `#3fd2ff` 10.4:1 | `#027592` 5.0:1 |
| Types | `syntax.type` | `#6f9bff` 7.8:1 | `#6f9bff` 6.9:1 | `#154adc` 6.4:1 |
| Constants | `syntax.constant` | `#ff7d93` 8.6:1 | `#ff7d93` 7.6:1 | `#b5043c` 6.4:1 |
| Parameters | `syntax.parameter` | `#ff93e2` 10.5:1 | `#ff93e2` 9.2:1 | `#a90286` 6.5:1 |
| Links | `syntax.link` | `#6f9bff` 7.8:1 | `#6f9bff` 6.9:1 | `#154adc` 6.4:1 |
| Line numbers¹ | `base.subtle` | `#68626c` 3.6:1 | `#66676e` 3.3:1 | `#9c9da5` 2.5:1 |
<!-- contrast:end -->

¹ Line numbers, unused code and disabled text are meant to recede and aren't checked (WCAG exempts inactive text).

</details>

## How it's built

Each variant is one file in `palette/`, in the [W3C design tokens format](https://www.designtokens.org/tr/drafts/format/), and every port is generated from those files. A palette has two layers:

- Primitives: `base` (backgrounds, borders, greys and text), `accent` (the hues and their bright versions) and `ansi` (the 16 terminal colours).
- Roles: `syntax`, `editor`, `diff`, `status`, `vcs`, `diagnostic`, `terminal` and `ui`.

Text roles point at a primitive, for example `"keyword": { "$value": "{accent.magenta}" }`, and can point at a different one per variant. All three variants use the same roles: on Light, the bright tones are deeper instead of lighter, so the same text roles stay readable there. Tinted backgrounds, such as selections, diff lines and search matches, have their own values.

The templates in `templates/` refer to roles instead of colours. `build.mjs`, a Node script without dependencies (Node 20 or later), fills them in, and writes formats like iTerm2's property lists directly:

```sh
node build.mjs           # write every port
node build.mjs --check   # fail if a port is out of date or a text colour misses 4.5:1
node build.mjs contrast  # print the contrast table
```

The version in `package.json` goes into the IntelliJ plugin, the VS Code extension and the Obsidian manifest. CI runs `--check` on every push, so the generated files can't drift from the palette.

## License

[MIT](LICENSE)
