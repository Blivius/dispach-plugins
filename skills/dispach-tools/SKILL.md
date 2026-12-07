---
name: dispach-tools
description: "Give a Dispach agent tools and decide what it may run: shell and files (system provider), web search, remote MCP servers, Composio, pinning, and tools.policy allow/deny rules. Use when adding a tool or MCP server to a Dispach agent, restricting commands, or a tool is missing or refused."
---

# Tools and policy

Tools come from **providers** under `tools.providers`, and the agent only gets the ones **pinned** by
name in `tools.pinned`. A provider adding a tool changes nothing until it is pinned. See what an agent
actually resolved:

<!-- check -->
```bash
dispach tools <agent>
```

## Common providers

| Provider | Gives | Easiest way to turn it on |
| --- | --- | --- |
| `system` | `exec`, `file_read`, `file_write`, `file_edit`, `glob`, `grep` | `init --system read\|write\|full` |
| `web` | fetch and search (Tavily, Brave, Exa) | `init --web fetch\|search` |
| `composio` | the person's connected apps | `init --composio connected` |
| `mcp` | tools from remote MCP servers over Streamable HTTP | manifest, below |

For an existing agent, `dispach config list <agent>` shows `tools.providers`, `tools.pinned` and
`tools.policy` with what each accepts, and `dispach config set` changes them with validation.

## A remote MCP server

```yaml
tools:
  providers:
    mcp:
      servers:
        tracker:                                   # lowercase; prefixes every tool: tracker__<tool>
          url: https://example.com/mcp             # http(s) only; stdio servers need an HTTP front
          headersEnv: { Authorization: TRACKER_MCP_TOKEN }   # header → env var NAME
  pinned: [tracker__search, tracker__create_issue]
```

A credential in the URL is refused; use `headersEnv`. The agent loads without the tools and picks them
up after its first refresh; `dispach tools <agent> --warm` fetches them now.

## Policy: whether a call may run

`tools.policy` has `allow` and `deny` rule lists plus a `mode` (`allow`, `ask` or `deny`) for calls no
rule names. Deny beats allow. Rules name a tool, optionally narrowed by its argument:

```yaml
tools:
  policy:
    mode: deny
    allow: ["exec(git status*)", "exec(npm test*)", "file_read"]
    deny: ["exec(*rm -rf*)"]
```

- A compound shell command is checked per subcommand, so `git status; rm x` is refused by the rule above.
- An argument pattern matches a string, so `exec(tool *)` also matches `tool --any-dangerous-flag`.
  To allow one command safely, wrap it in a script with fixed flags and allow only the script.
- A policy decides **whether** a command runs, not **where**. Containment is the deployment's job: a
  container, a VM, or the tool's own sandbox.
- Some settings can't be loosened by the agent itself (removing a deny rule, turning off the
  untrusted-content write gate). That is deliberate.

Tool output from outside (web pages, MCP servers) is marked untrusted, and by default a mutating tool
is refused in a turn that has read it (`tools.untrusted.onMutate: refuse`).

Reference: https://dispach.blivius.com/docs/runtime/concepts/tools-and-phases?ref=plugin and
https://dispach.blivius.com/docs/runtime/concepts/security-and-trust?ref=plugin
