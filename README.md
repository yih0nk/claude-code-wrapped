# Claude Code Wrapped

Your year in Claude Code, as an animated story and three cards you can post.

```bash
npx wrapped-cc
```

That is the whole install. It reads the history Claude Code already keeps on your machine, opens a page in your browser, and uploads nothing.

> Unofficial fan project. Not made by, affiliated with, or endorsed by Anthropic. "Claude" and "Claude Code" are Anthropic's names; the pixel crab is this project's own mascot.

<!-- screenshots go here, made from synthetic data only -->

## What you get

- A story that plays in a fake terminal: your grind (sessions, streak, heatmap), when you work, top tools, your subagent swarm, what you shipped, how you prompt, models, the bill, and your archetype.
- Three cards, 1080×1350, saved as PNG from the page: a receipt, a terminal, and a player card.
- An archetype. One of ten, from AGENT MAXXER to CASUAL ENJOYER, picked from your numbers.
- A text summary in the terminal, for people who do not want a browser.

## Requirements

Node 18 or newer, and some Claude Code history on the machine. Works on macOS, Linux and Windows. No dependencies are installed.

## Use it as a Claude Code plugin

```text
/plugin marketplace add yih0nk/claude-code-wrapped
/plugin install ccwrapped@ccwrapped
/ccwrapped:wrapped
```

Claude runs the same local script, gives you the link to your page, and roasts you a little using only the totals the script prints. Plugin commands are always prefixed with the plugin name, which is why it is `/ccwrapped:wrapped` and not `/wrapped`.

## Options

| Option | What it does |
| --- | --- |
| `--year <yyyy>` | Year to wrap. Default is this year (last year during the first two weeks of January). |
| `--all` | Everything on disk, ignoring the year. |
| `--since <date>` / `--until <date>` | A custom range, `YYYY-MM-DD`. `--until` is exclusive. |
| `--dir <path>` | Claude Code config folder, if it is not in the usual place. |
| `--out <file>` | Where to write the page. Default is a temp file. |
| `--no-open` | Write the page without opening a browser. |
| `--summary` | Print the text summary only. |
| `--json` | Print the aggregate numbers as JSON. |
| `--names` | Include project folder names. Off by default. |
| `--phrases` | Include your most-used words. Off by default. |
| `--hide-cost` | Leave the dollar figure off the page and cards. |
| `--handle <@you>` | Put a handle on the cards. |

On the page: click or `→` for the next scene, `←` to go back, `p` to pause, `r` to replay. Click a card to zoom, then save or copy it.

## Privacy

Everything runs on your machine.

- No network requests. No telemetry. No account. The page is a single HTML file opened from disk, with its font built in.
- The tool reads your transcripts to count things. It does not copy prompts, replies, file contents or file paths into the page, the cards, the JSON or the terminal output.
- The page and cards contain aggregate numbers only: counts, dates, hours, tool names, model names, file extensions, and the names of well-known dev commands (`git`, `npm` and so on).
- Project names appear only if you pass `--names`. Your most-used words appear only if you pass `--phrases`. Names of your own custom slash commands are never shown, only how many you used.
- Nothing is shared unless you save a card and post it yourself. The "post on X" button opens a draft with a short line of text; you attach the image and press post.

The test suite checks this: it plants fake secret project names and words in synthetic history and fails if they show up in the output.

## What it reads

| Path | Used for |
| --- | --- |
| `~/.claude/projects/**/*.jsonl` | Sessions, prompts, tool calls, models, tokens, subagents. |
| `~/.claude/history.jsonl` | Prompt counts and dates for months whose transcripts are gone. |

It also checks `$CLAUDE_CONFIG_DIR` and `$XDG_CONFIG_HOME/claude`. Files are opened read-only and nothing in those folders is changed.

## How the numbers are computed

- **Prompts** are messages you typed. Tool results, slash-command wrappers, compaction summaries and subagent traffic are left out.
- **Tokens** are counted once per API response. Transcripts repeat the same usage record on several lines; adding them all up overstates usage by a lot, so records are de-duplicated by message id.
- **The dollar figure** is tokens multiplied by public API list prices for each model. It is what the usage would cost at pay-as-you-go rates, not what you paid; most people are on a subscription. Models missing from the price table are skipped and the figure is marked as partial.
- **Lines written** counts lines in Edit and Write calls. It is lines Claude wrote, not net lines that survived in your repo.
- **Streak** is the longest run of consecutive days with at least one prompt, in your local time zone.
- **Coverage.** Claude Code deletes old transcripts after a while (30 days by default; see `cleanupPeriodDays` in its settings). For older months only prompt counts and dates survive, so tools, tokens and cost cover the period your transcripts still exist for. The page shows the date range it found.

## Limits

- Developed and run on macOS. Linux and Windows are covered by tests on synthetic history with those path layouts, and have not yet been run on real machines.
- Saving cards as PNG is checked in Chromium browsers. Safari and Firefox are not yet checked; if saving fails there, open the page in Chrome or Edge.
- Usage from claude.ai chat or the API is not included. This reads Claude Code history only.

## Development

```bash
npm test
```

Tests use synthetic history built in `test/fixtures.mjs`: an empty folder, one session, an old transcript format with Windows paths, history-only months, and a large history. There is no build step and there are no dependencies.

## License

MIT for the code. The bundled VT323 font is under the SIL Open Font License; see `assets/fonts/NOTICE.md`.
