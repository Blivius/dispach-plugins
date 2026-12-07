---
name: dispach-codex
description: "Steer OpenAI Codex from Telegram or WhatsApp through a Dispach agent, and let Codex (or Claude Code, or any MCP client) ask the owner a question or notify them in their chat via the agent's MCP endpoint (ask_owner, notify_owner). Use when someone wants to run coding agents from their phone, get notified when Codex finishes, or connect Codex to a Dispach agent over MCP."
---

# Codex from a chat, through Dispach

Two pieces, usable separately:

1. **The agent's MCP endpoint.** A serving agent answers MCP (Streamable HTTP) at
   `http://127.0.0.1:7420/v1/agents/<agent-id>/mcp` with a bearer token. Its tools let a coding agent
   `ask` the Dispach agent something, and, when the agent has an owner target, `notify_owner` (one-way)
   and `ask_owner` + `get_reply` (a question to the owner's chat, answered by their next message).
2. **The `codex-control` example.** A Dispach agent on Telegram that starts `codex exec` jobs on the
   owner's repos, relays Codex's questions, reports when Codex finishes, and continues the same Codex
   session when the owner replies.

## First, check the installed release has it

Start the agent, then:

```bash
curl -s -o /dev/null -w '%{http_code}\n' -X POST -H "Authorization: Bearer $TOKEN" \
  http://127.0.0.1:7420/v1/agents/<agent-id>/mcp
```

`404` means this release predates the endpoint: upgrade Dispach (see the `dispach-setup` skill) before
going further. Any other status means the route exists.

## Connect Codex to an agent

<!-- check -->
```bash
codex mcp add dispach --url http://127.0.0.1:7420/v1/agents/<agent-id>/mcp \
  --bearer-token-env-var DISPACH_TOKEN
```

For headless `codex exec` runs, Codex refuses a non-read-only MCP tool under
`approval_policy = "never"` unless the server allows it. Add this under `[mcp_servers.dispach]` in
`~/.codex/config.toml`:

```toml
default_tools_approval_mode = "approve"
```

Claude Code and Antigravity can use the `dispach-agent` plugin from the same marketplace instead, which
asks for the URL and token when it is installed. Gemini CLI takes the server under `mcpServers` in its
settings (`httpUrl` plus an `Authorization` header).

`DISPACH_TOKEN` holds the server token or, better, a key from
`dispach credential create --label codex --agents <agent-id> --can read,chat`.

For the owner tools, the manifest needs an owner target the channel can send to:

```yaml
delivery:
  targets:
    owner: { channel: tg, to: "<numeric chat id>" }   # from: dispach schedules <agent> --recipients
```

and the owner should run `dispach owner adopt <agent>`, so their chat, their notifications and
Codex's questions land in one conversation.

## The full remote: `codex-control`

The example lives in the Dispach repository at `examples/codex-control/` with a README listing the
setup in order. Its shape, worth keeping if you adapt it:

- The agent can run exactly two wrapper scripts, `bin/codex-job` (start a job in the background) and
  `bin/codex-reply` (continue a thread). `tools.policy` is `mode: deny` with only those allowed.
- **Never allow `codex exec *` directly**: a policy rule matches argument text, so it would also allow
  `--dangerously-bypass-approvals-and-sandbox`. The wrappers fix Codex's flags (`workspace-write`
  sandbox, the MCP server, the notify hook) and refuse flag-shaped input.
- Codex's `notify` hook calls `notify_owner` with Codex's last message and the thread id, which is how
  the owner's next reply is routed to `codex exec resume`.
- `codex exec` waits forever on an open stdin; run it with `</dev/null`.
- `allowFrom` must be the owner alone: anyone who can message the agent as the owner can run Codex on
  their repos.

Codex's flags move often. Read `codex exec --help` and `codex exec resume --help` on the installed
version rather than trusting any flag list, including this one.
