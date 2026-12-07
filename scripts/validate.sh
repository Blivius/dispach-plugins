#!/bin/sh
# Every validator that is installed, against this repo. Exits non-zero on the first failure.
set -e
cd "$(dirname "$0")/.."

# Frontmatter: name and description only (other clients refuse Claude-only fields), and the name
# matches the folder (Antigravity requires it).
for f in skills/*/SKILL.md; do
  dir=$(basename "$(dirname "$f")")
  keys=$(awk 'NR==1 && $0!="---"{exit 1} NR>1 && $0=="---"{exit} NR>1{sub(/:.*/,""); print}' "$f" | sort | tr '\n' ' ')
  [ "$keys" = "description name " ] || { echo "$f: frontmatter must be exactly name and description (has: $keys)"; exit 1; }
  grep -q "^name: $dir\$" "$f" || { echo "$f: name must be $dir"; exit 1; }
  # Quoted, because a bare ": " in it is a nested mapping to a strict YAML parser: the skills CLI then
  # skips the skill with only a warning, and `npx skills add` installed three skills of seven.
  grep -q '^description: ".*"$' "$f" || { echo "$f: description must be double-quoted"; exit 1; }
done
echo "frontmatter ok"

for f in .claude-plugin/*.json .codex-plugin/plugin.json .antigravity-plugin/plugin.json .agents/plugins/marketplace.json gemini-extension.json plugins/*/.*-plugin/plugin.json plugins/*/mcp_config.json; do
  node -e 'JSON.parse(require("fs").readFileSync(process.argv[1]))' "$f"
done
v=$(node -p 'new Set([".claude-plugin/plugin.json",".codex-plugin/plugin.json",".antigravity-plugin/plugin.json","gemini-extension.json","plugins/dispach-agent/.claude-plugin/plugin.json","plugins/dispach-agent/.antigravity-plugin/plugin.json"].map(f=>require("./"+f).version)).size')
[ "$v" = 1 ] || { echo "manifests disagree on version"; exit 1; }
echo "manifests ok"

if command -v claude >/dev/null; then claude plugin validate . && claude plugin validate plugins/dispach-agent; fi
if command -v agy >/dev/null; then agy plugin validate . --strict && agy plugin validate plugins/dispach-agent; fi
