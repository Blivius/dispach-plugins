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

| Agent | Command |
| --- | --- |
| Claude Code | `/plugin marketplace add blivius/dispach-plugins` then `/plugin install dispach@dispach-plugins` |
| Codex | `codex plugin marketplace add blivius/dispach-plugins` then install `dispach` from `/plugins` |
| Antigravity | `agy plugin install https://github.com/blivius/dispach-plugins` |
| Gemini CLI | `gemini extensions install https://github.com/blivius/dispach-plugins` |
| Any agent (skills.sh) | `npx skills add blivius/dispach-plugins` |

No MCP server, hooks, or binaries are installed: the plugin is Markdown only.

## Layout

The repository root is the plugin, so every platform reads the same `skills/` folder:
`.claude-plugin/` (Claude plugin and marketplace), `.codex-plugin/` and `.agents/plugins/` (Codex),
`.antigravity-plugin/` (Antigravity), `gemini-extension.json` (Gemini CLI). The connector lives in `plugins/dispach-agent/`. `scripts/validate.sh` runs every installed validator.

## Privacy

The `dispach` plugin is Markdown: it collects nothing and sends nothing anywhere. Docs links carry
`?ref=plugin` so the docs site can count visits that came from it. The optional `dispach-agent`
connector talks only to the Dispach server you point it at ([its README](plugins/dispach-agent/README.md#privacy)).

## License

Apache-2.0
