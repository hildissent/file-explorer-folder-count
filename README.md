# Chosen Folder Count

An Obsidian plugin that shows note counts in the file explorer for the folders you choose, instead of for every folder.

> **Warning:** This plugin was created for personal use and is not actively maintained or supported. The bulk of the code was written by AI (Claude by Anthropic). Use at your own risk.

Adapted from [file-explorer-note-count](https://github.com/ozntel/file-explorer-note-count) by Ozan Tellioglu. The DOM handling and vault event handling come from that project.

## Features

- A settings list of folder paths to count, one per line. An empty list shows counts for all folders.
- Wildcards: `folder/*` counts direct children, `folder/**` counts all descendants.
- A toggle to exclude index-style notes (files named `index`, or matching the parent folder's name).
- A toggle to keep showing counts when a folder is expanded.

## Install

There is no release build or community-plugin listing. Build it yourself:

```bash
mise install        # Node and pnpm versions are pinned in mise.toml
pnpm install
pnpm build
```

Copy `build/main.js`, `build/manifest.json` and `build/styles.css` into `<vault>/.obsidian/plugins/file-explorer-folder-count/`, reload Obsidian and enable the plugin.

## License

[MIT](LICENSE). The upstream project declares an MIT license in its `package.json` but does not ship a license file, so no upstream copyright line is reproduced here. See the attribution above.
