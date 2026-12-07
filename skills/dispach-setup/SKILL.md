---
name: dispach-setup
description: "Install Dispach and create a working agent from the command line: install the binary, run `dispach init` non-interactively, fill in secrets, validate, and start it serving. Use when someone wants to set up, create, install or start a Dispach agent, or pick its model."
---

# Set up a Dispach agent

Dispach is an open-source agent runtime. An agent is a directory holding `agent.yaml` (the manifest),
a `.env` beside it (secrets only), and a `workspace/`. The `dispach` command creates, validates and
serves agents. Its own help is the source of truth for flags; this skill gives the order of steps.
`references/cli.md` beside this file is every command's `--help`, generated from the release the
plugin was checked against; the installed binary's `--help` wins if they differ.

## 1. Install

Check first: `dispach --version`. If it is missing, pick one:

<!-- check -->
```bash
npm install --global dispach                            # needs Node 26.13 or later
curl -fsSL https://dispach.blivius.com/install.sh | sh  # macOS/Linux, carries its own Node
brew install blivius/tap/dispach
```

Windows: WSL or the container. Details: https://dispach.blivius.com/docs/runtime/quickstart/install-and-serve?ref=plugin

## 2. Create the agent

Run `dispach init --help` first and use the flags it lists. Always pass `--yes` from an agent: without a
terminal it never prompts, and when something has no default it refuses and names the missing flags.
Read that refusal and add what it names; never guess a person's name or the agent's name, ask.

<!-- check -->
```bash
dispach init --yes --user "<person's name>" --name "<agent name>" \
  --purpose "<one line>" --preset <endpoint> --model <model id>
```

- `--preset` picks the endpoint (OpenAI, Anthropic, DeepSeek, OpenRouter, Ollama, Bedrock, a custom
  base URL and more; the help lists them). Ask which model the person wants rather than choosing one.
- The key goes in an env var named by `--api-key-env`; the manifest holds the name, never the value.
- `--telegram connected`, `--whatsapp connected`, `--system`, `--web`, `--schedules` add the matching
  blocks. For channels, see the `dispach-channels` skill.
- By default the agent lands in `~/.dispach/agents/<slug>/` and init installs a background service.
  Pass `--daemon none` when the person does not want one (a container, a test, a one-off).
- init prints where it wrote the agent. Use that path as `<agent>` below; a bare agent name also works
  for agents in `~/.dispach/agents/`.

## 3. Secrets

init writes a `.env` beside `agent.yaml` with the variable names and empty values. **Do not read or
print `.env`, and do not ask for a secret in the chat.** Ask the person to fill it in themselves,
either by editing the file or with the prompted, unechoed command:

```bash
dispach config env <agent> MODEL_API_KEY
```

## 4. Validate, then serve

<!-- check -->
```bash
dispach validate <agent>
dispach serve <agent>          # foreground; HTTP API on 127.0.0.1:7420
```

`validate` exits non-zero with a `hint` line naming the fix (a missing env var, a bad field). Fix that
and run it again before serving. If init installed the service, `dispach status` shows it running and
`dispach daemon restart <agent>` reloads it after edits.

## 5. Change settings later

`dispach config list <agent>` prints every setting with its current value; `config get` and
`config set` read and change one by its path. Example: `dispach config set <agent> model.main.id <id>`.
A value that would make the manifest invalid is refused before anything is written.

## Using a ChatGPT plan instead of an API key

`dispach auth chatgpt login` signs in with ChatGPT so the owner's own agents can run on their plan.
See `dispach auth --help`.

Reference: https://dispach.blivius.com/docs/runtime/reference/manifest-fields?ref=plugin
