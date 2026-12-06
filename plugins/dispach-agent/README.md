# Dispach agent connector

Connects your coding agent to one of **your own** running Dispach agents over MCP
(`POST /v1/agents/<agent-id>/mcp`). Once it's connected, the coding agent can:

- `ask` the agent something and read the turn back (`get_turn`);
- list and decide the agent's pending approvals;
- `notify_owner`: send you a message in the agent's chat, for example "Codex finished";
- `ask_owner` / `get_reply`: ask you a question there and wait for your next message.

The owner tools need an owner target in the agent's manifest (`delivery.targets.owner`). The
`dispach-codex` skill in the main `dispach` plugin covers the setup.

## Needs

A Dispach release with the MCP endpoint (0.3.1 or later), the agent served with `dispach serve`, and a
token: the server token or, better, a scoped key:

```bash
dispach credential create --label coding-agent --agents <agent-id> --can read,chat
```

## Install

| Agent | How |
| --- | --- |
| Claude Code | `/plugin install dispach-agent@dispach-plugins`; it asks for the server, agent id and token |
| Codex | no plugin needed (Codex doesn't expand variables in a plugin's MCP URL): `codex mcp add dispach --url http://127.0.0.1:7420/v1/agents/<agent-id>/mcp --bearer-token-env-var DISPACH_MCP_TOKEN`, then export `DISPACH_MCP_TOKEN` |
| Antigravity | `agy plugin install https://github.com/blivius/dispach-plugins/tree/main/plugins/dispach-agent`, then `agy plugin enable dispach-agent`, which asks for the URL and token |
| Gemini CLI | no subfolder installs; add the server by hand as the `dispach-codex` skill shows |

## Privacy

The connector talks only to the Dispach server whose URL you enter, normally on your own machine. It
sends nothing to Blivius or any third party. What your agent does with a message is up to that agent's
own configuration.
