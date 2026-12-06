#!/bin/sh
# Installs the plugin from /src (mounted read-only) into each agent and checks all seven skills arrive.
set -e
cp -r /src /repo && cd /repo
want="dispach-api dispach-channels dispach-codex dispach-debug dispach-schedules dispach-setup dispach-tools"
check() { got=$(find "$2" -name SKILL.md -path '*dispach-*' | sed 's|/SKILL.md||; s|.*/||' | sort -u | tr '\n' ' ')
  [ "$got" = "$want " ] && echo "ok   $1" || { echo "FAIL $1: $got"; exit 1; }; }

claude plugin marketplace add /repo >/dev/null && claude plugin install dispach@dispach-plugins >/dev/null
check "Claude Code" ~/.claude/plugins
claude plugin install dispach-agent@dispach-plugins >/dev/null
claude plugin details dispach-agent@dispach-plugins | grep -q "MCP servers (1)" && echo "ok   Claude Code connector" || { echo "FAIL Claude Code connector"; exit 1; }
codex plugin marketplace add /repo >/dev/null && codex plugin add dispach@dispach-plugins >/dev/null
check "Codex" ~/.codex/plugins
echo y | gemini extensions install /repo --consent >/dev/null 2>&1
check "Gemini CLI" ~/.gemini/extensions/dispach
n=$(npx -y skills add /repo --list 2>&1 | grep -oE 'dispach-[a-z]+' | sort -u | wc -l)
[ "$n" -eq 7 ] && echo "ok   skills.sh" || { echo "FAIL skills.sh: $n skills"; exit 1; }
