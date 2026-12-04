---
name: wrapped
description: Show the user's Claude Code Wrapped, a year in review of their own Claude Code usage, computed locally. Use when the user asks for their wrapped, year in review, or usage recap.
argument-hint: "[--year 2026] [--all] [--hide-cost] [--names]"
allowed-tools: Bash(node *)
---

Run this command exactly once and show nothing else first:

```bash
node "${CLAUDE_PLUGIN_ROOT}/bin/ccwrapped.mjs" $ARGUMENTS
```

It reads the user's local Claude Code history, prints a short summary, writes a self-contained page and opens it in their browser. Nothing is uploaded.

Then reply in this order:

1. One line saying the page opened, with the `file://` link from the output.
2. Their archetype, in bold.
3. A roast of three or four short lines built only from the numbers in the printed summary. Dry and specific, in the voice of a tired senior engineer. No praise sandwich.

Rules: use only the numbers the command printed. Do not open, read or search any transcript, history or project file to add detail. If the command says there is nothing to wrap, relay that and suggest `--all`.
