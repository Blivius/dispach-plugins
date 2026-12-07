# Dispach plugin

Skills that teach your coding agent to set up, run and call [Dispach](https://dispach.blivius.com?ref=plugin)
agents: the open-source agent runtime your product calls over HTTP, that also lives on Telegram,
WhatsApp, Slack and Teams, uses tools, remembers, and runs on a schedule.

Ask your agent things like *"set up a Dispach agent that answers on Telegram with deepseek-v4-flash"*
or *"call my Dispach agent from this Next.js route"*, and it follows the right procedure instead of
guessing flags.

| Skill | Covers |
| --- | --- |
| `dispach-setup` | install, `dispach init` without prompts, secrets, validate, serve |
| `dispach-channels` | Telegram, WhatsApp, Slack, Teams, `allowFrom`, delivery addresses |
| `dispach-tools` | shell and files, web, remote MCP servers, Composio, `tools.policy` |
| `dispach-schedules` | cron, interval and one-shot schedules delivered to a chat |
| `dispach-api` | the HTTP API and TypeScript client: turns, streams, approvals, scoped keys |
| `dispach-debug` | status, validate, logs, turn records, error hints |
| `dispach-codex` | steer Codex from your phone; `ask_owner` / `notify_owner` over MCP |

The skills never pin a Dispach version or copy a flag list: they send the agent to `dispach <command>
--help`, which is always current.

## Install

| Agent | Install | Update |
| --- | --- | --- |
| Claude Code | `claude plugin marketplace add blivius/dispach-plugins`, then `claude plugin install dispach@dispach-plugins` | `claude plugin update dispach@dispach-plugins` |
| Codex | `codex plugin marketplace add blivius/dispach-plugins`, then `codex plugin add dispach@dispach-plugins` | `codex plugin marketplace upgrade dispach-plugins`, then the same `add` |
| Gemini CLI | `gemini extensions install https://github.com/blivius/dispach-plugins` | `gemini extensions update dispach` |
| Antigravity | `agy plugin install https://github.com/blivius/dispach-plugins` | the same `install` |
| Any agent ([skills.sh](https://skills.sh)) | `npx skills add blivius/dispach-plugins` | `npx skills update` |

Inside Claude Code the same commands work as `/plugin marketplace add …` and `/plugin install …`.
One skill only: `npx skills add blivius/dispach-plugins --skill dispach-channels`. Without installing:
`npx skills use blivius/dispach-plugins@dispach-setup` prints the skill as a prompt for any agent.

No MCP server, hooks, or binaries are installed: the plugin is Markdown only. To give a coding agent
tools on your running agent, see [Coding agents: plugin and MCP](https://dispach.blivius.com/docs/runtime/guides/coding-agents?ref=plugin).

## Help

- **A skill gave wrong steps, or an install failed:** [open an issue here](https://github.com/blivius/dispach-plugins/issues)
  with your coding agent, the command and what it printed.
- **Dispach itself misbehaves:** [blivius/dispach issues](https://github.com/blivius/dispach/issues).
- **How something works:** the [docs](https://dispach.blivius.com/docs/runtime?ref=plugin).
- **Anything else:** hello@blivius.com.

## Layout

The repository root is the plugin, so every platform reads the same `skills/` folder:
`.claude-plugin/` (Claude plugin and marketplace), `.codex-plugin/` and `.agents/plugins/` (Codex),
`.antigravity-plugin/` (Antigravity), `gemini-extension.json` (Gemini CLI). The connector lives in `plugins/dispach-agent/`. `scripts/validate.sh` runs every installed validator.

## Privacy

- **What it collects:** nothing. The `dispach` plugin is Markdown: instructions your coding agent
  reads. It has no code that runs, no server, and no analytics, and it never asks for or reads a
  secret; the skills tell the agent to leave `.env` files to you.
- **Who receives data:** no one, from the plugin. The commands the skills suggest run on your machine
  and talk only to what you configure (your Dispach agent, your model provider, your chat apps).
  The optional `dispach-agent` connector talks only to the Dispach server you point it at
  ([its README](plugins/dispach-agent/README.md#privacy)).
- **Links:** docs links carry `?ref=plugin`, so the docs site can count visits that came from the
  plugin. The parameter carries nothing about you.
- **Retention:** the plugin keeps nothing, so there is nothing to retain or delete.
- **Your controls:** uninstall the plugin at any time; nothing stays behind. Questions:
  hello@blivius.com or [an issue](https://github.com/blivius/dispach-plugins/issues).

## Terms

These terms cover the Dispach plugin and the `dispach-agent` connector in this repository.

- **License.** The plugin is open source under the Apache-2.0 license below. You may use, copy,
  change and share it under that license.
- **As is.** It is provided as is, without warranty of any kind, as the license says. Blivius is not
  liable for losses arising from its use, to the extent the law allows.
- **What it does.** The skills are instructions for your coding agent. Your agent decides what to
  run, on your machine and under your permissions, and you remain responsible for reviewing the
  commands it runs, the agents you create and the data you give them.
- **Other services.** Dispach itself is governed by its own Apache-2.0 license. The model providers,
  chat apps and other services you connect an agent to are governed by their own terms.
- **No affiliation.** Naming OpenAI, Anthropic, Google, Codex, Claude Code, Antigravity, Gemini CLI,
  Telegram, WhatsApp, Slack or Microsoft Teams does not mean they endorse this plugin.
- **Changes.** These terms may change; the repository's history shows every change and when it was
  made.

Questions: hello@blivius.com.

## License

Apache-2.0
